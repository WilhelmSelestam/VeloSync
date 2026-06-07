"use server"

import { getCurrentUser } from "@/src/features/auth/functions"
import { revalidatePath } from "next/cache"
import { db } from "@/src/lib/db"
import {
  activities,
  plannedWorkouts,
  Activity,
  PlannedWorkout,
} from "@/src/lib/db/schema/activities"
import {
  activityStreams,
  ActivityStream,
  InsertActivityStream,
} from "@/src/lib/db/schema/activityStreams"
import { eq, and } from "drizzle-orm"
import { Workout } from "./types"
import {
  IntervalsMapData,
  IntervalsMapDataSchema,
} from "../integrations/intervals/types"
import { getIntervalsAuth } from "../integrations/intervals/actions"

export async function getWorkout(id: string): Promise<Workout | null> {
  const [activity] = await db
    .select()
    .from(activities)
    .where(eq(activities.id, id))
    .limit(1)

  if (activity) {
    const base = {
      id: activity.id,
      status: "completed" as const,
      date: new Date(activity.start_date_local),
      title: activity.name,
      duration: Math.round(activity.duration),
    }

    if (activity.type === "Run") {
      return {
        ...base,
        type: "Run",
        averageHeartRate: activity.average_heartrate || 0,
        distance: activity.distance || 0,
        averageSpeed: activity.average_speed || 0,
        heartRateData: [],
      }
    } else if (activity.type === "WeightTraining") {
      return {
        ...base,
        type: "WeightTraining",
        averageHeartRate: activity.average_heartrate || 0,
        heartRateData: [],
      }
    } else {
      return {
        ...base,
        type: "Ride",
        averagePower: activity.average_power || 0,
        normalizedPower: activity.normalized_power || 0,
        tss: activity.tss || 0,
        averageHeartRate: activity.average_heartrate || 0,
        distance: activity.distance || 0,
        averageSpeed: activity.average_speed || 0,
        heartRateData: [],
        powerData: [],
      }
    }
  }

  const [planned] = await db
    .select()
    .from(plannedWorkouts)
    .where(eq(plannedWorkouts.id, id))
    .limit(1)

  if (planned) {
    const base = {
      id: planned.id,
      status: "planned" as const,
      date: new Date(planned.start_date_local),
      title: planned.name,
      duration: 0,
      description: planned.description || undefined,
    }

    if (planned.type === "Run") {
      return { ...base, type: "Run" }
    } else if (planned.type === "WeightTraining") {
      return { ...base, type: "WeightTraining" }
    } else {
      return {
        ...base,
        type: "Ride",
        targetPowerZone: 0,
        intervals: [],
      }
    }
  }

  return null
}

const BASE_URL = "https://intervals.icu/api/v1"

export async function getActivityMapData(
  activityId: string,
): Promise<IntervalsMapData> {
  const auth = await getIntervalsAuth()

  const res = await fetch(
    BASE_URL + "/activity/" + activityId + "/map?weather=true",
    {
      headers: { Authorization: auth.authHeader },
      cache: "no-store",
    },
  )

  if (!res.ok) throw new Error("External API failed: " + res.statusText)

  const rawData = await res.json()
  const validatedRawData = IntervalsMapDataSchema.parse(rawData)
  return validatedRawData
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

export async function createPlannedWorkout(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const name = formData.get("name") as string
  const type = formData.get("type") as string
  const description = formData.get("description") as string
  const startDate = formData.get("startDate") as string

  const [newWorkout] = await db
    .insert(plannedWorkouts)
    .values({
      user_id: user.id,
      name,
      type,
      description,
      start_date_local: new Date(startDate).toISOString(),
      provider_activity_id: `manual_${crypto.randomUUID()}`,
    })
    .returning()

  revalidatePath("/dashboard")
  return newWorkout
}
