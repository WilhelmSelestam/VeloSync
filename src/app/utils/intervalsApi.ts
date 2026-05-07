// const ATHLETE_ID = process.env.INTERVALS_ATHLETE_ID
// const API_KEY = process.env.INTERVALS_API_KEY
// const BASE_URL = "https://intervals.icu/api/v1"

// const authHeader = `Basic ${Buffer.from(`API_KEY:${API_KEY}`).toString("base64")}`

// export async function getRecentActivities() {
//   const today = new Date()
//   const oldest = new Date(today)
//   oldest.setDate(today.getDate() - 3)

//   const formatDate = (d: Date) => d.toISOString().slice(0, 10) // yyyy-MM-dd

//   const params = new URLSearchParams({
//     oldest: formatDate(oldest),
//     newest: formatDate(today),
//   })

//   const res = await fetch(
//     `${BASE_URL}/athlete/${ATHLETE_ID}/activities?${params.toString()}`,
//     {
//       headers: { Authorization: authHeader },
//       next: { revalidate: 3600 },
//     },
//   )

//   if (!res.ok) {
//     const body = await res.text()
//     throw new Error(
//       `Failed to fetch activities: ${res.status} ${res.statusText} - ${body}`,
//     )
//   }

//   return res.json()
// }

// export async function getActivityStreams(activityId: string) {
//   const res = await fetch(`${BASE_URL}/activity/${activityId}/streams`, {
//     headers: { Authorization: authHeader },
//   })
//   if (!res.ok) throw new Error("Failed to fetch streams")
//   return res.json()
// }

import { z } from "zod"
import {
  IntervalsActivity,
  IntervalsActivityResponseSchema,
} from "@/src/features/types"

const ATHLETE_ID = process.env.INTERVALS_ATHLETE_ID
const API_KEY = process.env.INTERVALS_API_KEY
const BASE_URL = "https://intervals.icu/api/v1"

const authHeader = `Basic ${Buffer.from(`API_KEY:${API_KEY}`).toString("base64")}`

export async function getRecentActivities(): Promise<IntervalsActivity[]> {
  const today = new Date()
  const oldest = new Date(today)
  oldest.setDate(today.getDate() - 3)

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
  const validatedData = z.array(IntervalsActivityResponseSchema).parse(rawData)

  return validatedData
}

export async function getActivityStreams(activityId: string) {
  const res = await fetch(`${BASE_URL}/activity/${activityId}/streams`, {
    headers: { Authorization: authHeader },
  })
  if (!res.ok) throw new Error("Failed to fetch streams")
  return res.json()
}
