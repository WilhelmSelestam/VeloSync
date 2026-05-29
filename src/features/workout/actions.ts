"use server"

import { db } from "@/src/lib/db"
import { activities, plannedWorkouts } from "@/src/lib/db/schema/activities"
import { eq } from "drizzle-orm"
import { Workout } from "../types/workout"
import {
  IntervalsMapData,
  IntervalsMapDataResponseSchema,
  IntervalsMapDataSchema,
} from "../types/intervals"
import { getIntervalsAuth } from "../dashboard/actions"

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
        tss: 0,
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
  // const slimMapData = validatedRawData.map((activity) =>
  //   mapToMapData(activity, auth.userId),
  // )
  console.log(validatedRawData)
  return validatedRawData
}
