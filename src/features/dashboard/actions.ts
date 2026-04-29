"use server"

import { z } from "zod"
import {
  IntervalsActivity,
  IntervalsActivitySchema,
  ActivityStreamsResponseSchema,
  ActivityStreamsResponse,
  ActivityStreamSchema,
  ActivityStream,
} from "@/src/features/types"

const ATHLETE_ID = process.env.INTERVALS_ATHLETE_ID
const API_KEY = process.env.INTERVALS_API_KEY
const BASE_URL = "https://intervals.icu/api/v1"

const authHeader = `Basic ${Buffer.from(`API_KEY:${API_KEY}`).toString("base64")}`

export async function getRecentActivities(): Promise<IntervalsActivity[]> {
  const today = new Date()
  const oldest = new Date(today)
  oldest.setDate(today.getDate() - 30)

  // console.log(today, oldest)

  const formatDate = (d: Date) => d.toISOString().slice(0, 10)

  const params = new URLSearchParams({
    oldest: formatDate(oldest),
    newest: formatDate(today),
  })

  const res = await fetch(
    `${BASE_URL}/athlete/${ATHLETE_ID}/activities?${params.toString()}`,
    {
      headers: { Authorization: authHeader },
      next: { revalidate: 3600 },
    },
  )

  if (!res.ok) {
    const body = await res.text()
    throw new Error(
      `Failed to fetch activities: ${res.status} ${res.statusText} - ${body}`,
    )
  }

  const rawData = await res.json()
  const validatedData = z.array(IntervalsActivitySchema).parse(rawData)

  // console.log("Fething recent activities")

  return validatedData
}

export async function getActivityStreams(
  activityId: string,
): Promise<ActivityStream[]> {
  // console.log("Fething activities streams")

  const res = await fetch(`${BASE_URL}/activity/${activityId}/streams`, {
    headers: { Authorization: authHeader },
  })
  if (!res.ok) throw new Error("Failed to fetch streams")

  const rawData = await res.json()
  const validatedData = z.array(ActivityStreamSchema).parse(rawData)

  return validatedData
}
