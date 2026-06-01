"use server"

import { db } from "@/src/lib/db"
import {
  activities,
  syncState,
  Activity,
  plannedWorkouts,
  PlannedWorkout,
} from "@/src/lib/db/schema/activities"
import { eq, sql, and } from "drizzle-orm"
import {
  mapToActivityData,
  mapToPlannedWorkoutData,
} from "@/src/features/mappers"
import {
  IntervalsActivityResponseSchema,
  IntervalsPlannedWorkoutResponseSchema,
} from "@/src/features/types/intervals"
import {
  ActivityStream,
  InsertActivityStream,
  activityStreams,
} from "@/src/lib/db/schema/activityStreams"
import { getCurrentUser } from "@/src/features/auth/functions"
import {
  userIntegrations,
  decryptedSecrets,
} from "@/src/lib/db/schema/userIntegrations"
import { after } from "next/server"
import { UUID } from "crypto"

const BASE_URL = "https://intervals.icu/api/v1"
const CACHE_TTL_MS = 10 * 60 * 60 * 1000 // 10 Hours

export async function getIntervalsAuth() {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const [integration] = await db
    .select({
      athleteId: userIntegrations.external_user_id,
      apiKey: decryptedSecrets.decrypted_secret,
    })
    .from(userIntegrations)
    .innerJoin(
      decryptedSecrets,
      eq(userIntegrations.encrypted_api_key_id, decryptedSecrets.id),
    )
    .where(
      and(
        eq(userIntegrations.user_id, user.id),
        eq(userIntegrations.provider_name, "intervals.icu"),
      ),
    )

  if (!integration)
    throw new Error("Intervals.icu integration not found via user_integrations")

  const authHeader =
    "Basic " + Buffer.from("API_KEY:" + integration.apiKey).toString("base64")

  return {
    athleteId: integration.athleteId,
    authHeader,
    userId: user.id,
  }
}

async function fetchAndStorePlannedWorkouts(auth: {
  userId: string
  athleteId: string
  authHeader: string
}) {
  const today = new Date()
  const oldest = new Date(today)
  oldest.setDate(today.getDate() - 1)
  const newest = new Date(today)
  newest.setDate(today.getDate() + 30)

  const formatDate = (d: Date) => d.toISOString().slice(0, 10)
  const params = new URLSearchParams({
    oldest: formatDate(oldest),
    newest: formatDate(newest),
  })

  try {
    const res = await fetch(
      BASE_URL + "/athlete/" + auth.athleteId + "/events?" + params.toString(),
      {
        headers: { Authorization: auth.authHeader },
        cache: "no-store",
      },
    )

    if (!res.ok) throw new Error("External API failed: " + res.statusText)

    const rawData = await res.json()
    const validatedRawData =
      IntervalsPlannedWorkoutResponseSchema.parse(rawData)
    const slimActivities = validatedRawData.map((activity) =>
      mapToPlannedWorkoutData(activity, auth.userId),
    )

    if (validatedRawData.length > 0) {
      const savedWorkouts = await db
        .insert(plannedWorkouts)
        .values(slimActivities)
        .onConflictDoUpdate({
          target: plannedWorkouts.provider_activity_id,
          set: {
            start_date_local: sql`excluded.start_date_local`,
          },
        })
        .returning()

      await db
        .insert(syncState)
        .values({
          id: "intervals_planned_workouts_sync_" + auth.athleteId,
          user_id: auth.userId as UUID,
          last_synced_at: new Date(),
        })
        .onConflictDoUpdate({
          target: syncState.id,
          set: { last_synced_at: new Date() },
        })

      return savedWorkouts
    }
  } catch (error) {
    console.error("Failed to background sync planned workouts:", error)
  }
  return []
}

export async function getPlannedWorkouts(): Promise<PlannedWorkout[]> {
  let auth
  try {
    auth = await getIntervalsAuth()
  } catch (error) {
    const user = await getCurrentUser()
    if (!user) return []
    return await db
      .select()
      .from(plannedWorkouts)
      .where(eq(plannedWorkouts.user_id, user.id))
  }

  const syncId = "intervals_planned_workouts_sync_" + auth.athleteId

  const [state] = await db
    .select()
    .from(syncState)
    .where(eq(syncState.id, syncId))

  const isStale =
    !state ||
    Date.now() - new Date(state.last_synced_at).getTime() > CACHE_TTL_MS

  const cachedData = await db
    .select()
    .from(plannedWorkouts)
    .where(eq(plannedWorkouts.user_id, auth.userId))

  if (isStale) {
    if (cachedData.length > 0) {
      after(() => {
        fetchAndStorePlannedWorkouts(auth)
      })
      return cachedData
    } else {
      const newData = await fetchAndStorePlannedWorkouts(auth)
      return newData.length > 0 ? newData : cachedData
    }
  }

  return cachedData
}

async function fetchAndStoreRecentActivities(auth: {
  userId: string
  athleteId: string
  authHeader: string
}) {
  const today = new Date()
  const oldest = new Date(today)
  oldest.setDate(today.getDate() - 30)

  const formatDate = (d: Date) => d.toISOString().slice(0, 10)
  const params = new URLSearchParams({
    oldest: formatDate(oldest),
    newest: formatDate(today),
  })

  try {
    const res = await fetch(
      BASE_URL +
        "/athlete/" +
        auth.athleteId +
        "/activities?" +
        params.toString(),
      {
        headers: { Authorization: auth.authHeader },
        cache: "no-store",
      },
    )

    if (!res.ok) throw new Error("External API failed: " + res.statusText)

    const rawData = await res.json()
    const validatedRawData = IntervalsActivityResponseSchema.parse(rawData)
    const slimActivities = validatedRawData.map((activity) =>
      mapToActivityData(activity, auth.userId),
    )

    if (slimActivities.length > 0) {
      const savedActivities = await db
        .insert(activities)
        .values(slimActivities)
        .onConflictDoUpdate({
          target: activities.provider_activity_id,
          set: {
            name: sql`excluded.name`,
            start_date_local: sql`excluded.start_date_local`,
            description: sql`excluded.description`,
            average_power: sql`excluded.average_power`,
            normalized_power: sql`excluded.normalized_power`,
            average_heartrate: sql`excluded.average_heartrate`,
          },
        })
        .returning()

      await db
        .insert(syncState)
        .values({
          id: "intervals_sync_" + auth.athleteId,
          user_id: auth.userId as UUID,
          last_synced_at: new Date(),
        })
        .onConflictDoUpdate({
          target: syncState.id,
          set: { last_synced_at: new Date() },
        })

      return savedActivities
    }
  } catch (error) {
    console.error("Failed to background sync recent activities:", error)
  }
  return []
}

export async function getRecentActivities(): Promise<Activity[]> {
  let auth
  try {
    auth = await getIntervalsAuth()
  } catch (error) {
    const user = await getCurrentUser()
    if (!user) return []
    return await db
      .select()
      .from(activities)
      .where(eq(activities.user_id, user.id))
  }

  const syncId = "intervals_sync_" + auth.athleteId

  const [state] = await db
    .select()
    .from(syncState)
    .where(eq(syncState.id, syncId))

  const isStale =
    !state ||
    Date.now() - new Date(state.last_synced_at).getTime() > CACHE_TTL_MS

  const cachedData = await db
    .select()
    .from(activities)
    .where(eq(activities.user_id, auth.userId))

  if (isStale) {
    if (cachedData.length > 0) {
      after(() => {
        fetchAndStoreRecentActivities(auth)
      })
      return cachedData
    } else {
      const newData = await fetchAndStoreRecentActivities(auth)
      return newData.length > 0 ? newData : cachedData
    }
  }

  return cachedData
}

export async function getActivity(activityId: string): Promise<Activity> {
  const [activity] = await db
    .select()
    .from(activities)
    .where(eq(activities.id, activityId))
  return activity
}

export async function getPlannedWorkout(
  activityId: string,
  userId: string,
): Promise<PlannedWorkout> {
  const [activity] = await db
    .select()
    .from(plannedWorkouts)
    .where(
      and(
        eq(plannedWorkouts.id, activityId),
        eq(plannedWorkouts.user_id, userId),
      ),
    )
  return activity
}

export async function getActivityStreams(
  internalActivityId: string,
): Promise<ActivityStream[]> {
  const existingStreams = await db
    .select()
    .from(activityStreams)
    .where(eq(activityStreams.activity_id, internalActivityId))

  if (existingStreams.length > 0) {
    return existingStreams
  }

  const [activity] = await db
    .select({ externalId: activities.provider_activity_id })
    .from(activities)
    .where(eq(activities.id, internalActivityId))

  if (!activity) {
    throw new Error("Activity not found in database. Cannot fetch streams.")
  }

  const auth = await getIntervalsAuth()

  const res = await fetch(
    BASE_URL + "/activity/" + activity.externalId + "/streams",
    {
      headers: { Authorization: auth.authHeader },
    },
  )

  if (!res.ok) throw new Error("Failed to fetch streams from Intervals.icu")

  const rawStreams: { type: string; data: unknown }[] = await res.json()

  const streamsToInsert: InsertActivityStream[] = rawStreams.map((stream) => ({
    activity_id: internalActivityId,
    type: stream.type,
    data: stream.data as number[],
  }))

  const savedStreams = await db
    .insert(activityStreams)
    .values(streamsToInsert)
    .returning()

  return savedStreams
}

export async function getPowerStreamForActivity(internalActivityId: string) {
  const result = await db
    .select()
    .from(activityStreams)
    .where(
      and(
        eq(activityStreams.type, "watts"),
        eq(activityStreams.activity_id, internalActivityId),
      ),
    )

  return result.length > 0 ? result[0] : null
}

export async function getHeartRateStreamForActivity(
  internalActivityId: string,
) {
  const result = await db
    .select()
    .from(activityStreams)
    .where(
      and(
        eq(activityStreams.type, "heartrate"),
        eq(activityStreams.activity_id, internalActivityId),
      ),
    )

  return result.length > 0 ? result[0] : null
}
