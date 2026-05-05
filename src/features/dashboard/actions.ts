// "use server"

// import { z } from "zod"
// import {
//   IntervalsActivity,
//   IntervalsActivitySchema,
//   ActivityStreamSchema,
//   ActivityStream,
// } from "@/src/features/types"

// const ATHLETE_ID = process.env.INTERVALS_ATHLETE_ID
// const API_KEY = process.env.INTERVALS_API_KEY
// const BASE_URL = "https://intervals.icu/api/v1"

// const authHeader = `Basic ${Buffer.from(`API_KEY:${API_KEY}`).toString("base64")}`

// export async function getRecentActivities(): Promise<IntervalsActivity[]> {
//   const today = new Date()
//   const oldest = new Date(today)
//   oldest.setDate(today.getDate() - 30)

//   const youngest = new Date(today.getDate() + 10)

//   const formatDate = (d: Date) => d.toISOString().slice(0, 10)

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

//   const rawData = await res.json()
//   const validatedData = z.array(IntervalsActivitySchema).parse(rawData)

//   return validatedData
// }

"use server"

import { z } from "zod"
import { db } from "@/src/lib/db"
import {
  activities,
  syncState,
  ActivityData,
} from "@/src/lib/db/schema/activities"
import { eq, desc, sql } from "drizzle-orm"
import { mapToActivityData } from "@/src/features/mappers"
import {
  ActivityStream,
  ActivityStreamSchema,
  IntervalsActivitySchema,
} from "@/src/features/types"

const ATHLETE_ID = process.env.INTERVALS_ATHLETE_ID
const API_KEY = process.env.INTERVALS_API_KEY
const BASE_URL = "https://intervals.icu/api/v1"
const authHeader = `Basic ${Buffer.from(`API_KEY:${API_KEY}`).toString("base64")}`

const CACHE_TTL_MS = 60 * 60 * 1000 // 1 Hour

export async function getRecentActivities(): Promise<ActivityData[]> {
  // 1. Check sync state via Drizzle
  const [state] = await db
    .select()
    .from(syncState)
    .where(eq(syncState.id, "intervals_sync"))

  const isStale =
    !state ||
    Date.now() - new Date(state.last_synced_at).getTime() > CACHE_TTL_MS

  // 2. Return cached DB data if fresh
  if (!isStale) {
    return await db.select().from(activities).limit(30)
    // Assuming you want newest first, usually you'd add a start_date to your schema,
    // but for now we'll just return them.
  }

  // 3. If stale, fetch from Intervals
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

    // Validate raw API data with your Zod schema
    const validatedRawData = z.array(IntervalsActivitySchema).parse(rawData)

    // Map to your clean Drizzle schema type
    const slimActivities = validatedRawData.map(mapToActivityData)

    if (slimActivities.length > 0) {
      // 4. Perform Bulk Upsert in Drizzle
      await db
        .insert(activities)
        .values(slimActivities)
        .onConflictDoUpdate({
          target: activities.id,
          set: {
            name: sql`excluded.name`,
            start_date_local: sql`excluded.start_date_local`,
            description: sql`excluded.description`,
            average_power: sql`excluded.average_power`,
            normalized_power: sql`excluded.normalized_power`,
            average_heartrate: sql`excluded.average_heartrate`,
          },
        })
    }

    // 5. Update the Sync State
    await db
      .insert(syncState)
      .values({ id: "intervals_sync", last_synced_at: new Date() })
      .onConflictDoUpdate({
        target: syncState.id,
        set: { last_synced_at: new Date() },
      })

    return slimActivities
  } catch (error) {
    console.error("Sync failed, falling back to database:", error)
    // Fallback to database if the fetch or parsing fails
    return await db.select().from(activities).limit(30)
  }
}

export async function getActivityStreams(
  activityId: string,
): Promise<ActivityStream[]> {
  const res = await fetch(`${BASE_URL}/activity/${activityId}/streams`, {
    headers: { Authorization: authHeader },
  })
  if (!res.ok) throw new Error("Failed to fetch streams")

  const rawData = await res.json()
  const validatedData = z.array(ActivityStreamSchema).parse(rawData)

  return validatedData
}
