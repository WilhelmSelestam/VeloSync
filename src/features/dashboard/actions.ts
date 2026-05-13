"use server"

import { db } from "@/src/lib/db"
import { activities, syncState, Activity } from "@/src/lib/db/schema/activities"
import { eq, sql } from "drizzle-orm"
import { mapToActivityData } from "@/src/features/mappers"
import { IntervalsActivityResponseSchema } from "@/src/features/types"
import {
  ActivityStream,
  InsertActivityStream,
} from "@/src/lib/db/schema/activityStreams"
import { activityStreams } from "@/src/lib/db/schema/activityStreams"

const ATHLETE_ID = process.env.INTERVALS_ATHLETE_ID
const API_KEY = process.env.INTERVALS_API_KEY
const BASE_URL = "https://intervals.icu/api/v1"
const authHeader = `Basic ${Buffer.from(`API_KEY:${API_KEY}`).toString("base64")}`

const CACHE_TTL_MS = 60 * 60 * 1000 // 1 Hour
// const CACHE_TTL_MS = 60

export async function getRecentActivities(): Promise<Activity[]> {
  const [state] = await db
    .select()
    .from(syncState)
    .where(eq(syncState.id, "intervals_sync"))

  const isStale =
    !state ||
    Date.now() - new Date(state.last_synced_at).getTime() > CACHE_TTL_MS

  if (!isStale) {
    return await db.select().from(activities) //.limit(30)
  }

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
      `${BASE_URL}/athlete/${ATHLETE_ID}/activities?${params.toString()}`,
      {
        headers: { Authorization: authHeader },
        cache: "no-store",
      },
    )

    if (!res.ok) throw new Error(`External API failed: ${res.statusText}`)

    const rawData = await res.json()

    // console.log(rawData)

    const validatedRawData = IntervalsActivityResponseSchema.parse(rawData)

    const slimActivities = validatedRawData.map(mapToActivityData)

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
        .values({ id: "intervals_sync", last_synced_at: new Date() })
        .onConflictDoUpdate({
          target: syncState.id,
          set: { last_synced_at: new Date() },
        })

      return savedActivities
    }
    return []
  } catch (error) {
    console.error("Sync failed, falling back to database:", error)
    return await db.select().from(activities).limit(30)
  }
}

export async function getActivity(activityId: string): Promise<Activity> {
  const [activity] = await db
    .select()
    .from(activities)
    .where(eq(activities.id, activityId))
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

  const res = await fetch(
    `${BASE_URL}/activity/${activity.externalId}/streams`,
    {
      headers: { Authorization: authHeader },
    },
  )

  if (!res.ok) throw new Error("Failed to fetch streams from Intervals.icu")

  const rawStreams: any[] = await res.json()

  const streamsToInsert: InsertActivityStream[] = rawStreams.map((stream) => ({
    activity_id: internalActivityId,
    type: stream.type,
    data: stream.data,
  }))

  const savedStreams = await db
    .insert(activityStreams)
    .values(streamsToInsert)
    .returning()

  return savedStreams
}

export async function getPowerSteamForActivity(internalActivityId: string) {
  const existingStreams = await db
    .select()
    .from(activityStreams)
    .where(eq(activityStreams.type, "watts"))
    .$dynamic()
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

  const res = await fetch(
    `${BASE_URL}/activity/${activity.externalId}/streams`,
    {
      headers: { Authorization: authHeader },
    },
  )

  if (!res.ok) throw new Error("Failed to fetch streams from Intervals.icu")

  const rawStreams: any[] = await res.json()

  const streamsToInsert: InsertActivityStream[] = rawStreams.map((stream) => ({
    activity_id: internalActivityId,
    type: stream.type,
    data: stream.data,
  }))

  const savedStreams = await db
    .insert(activityStreams)
    .values(streamsToInsert)
    .returning()

  return savedStreams
}
