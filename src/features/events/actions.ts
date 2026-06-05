"use server"

import { db } from "@/src/lib/db"
import {
  events,
  eventAttendees,
  insertEventSchema,
} from "@/src/lib/db/schema/events"
import { plannedWorkouts } from "@/src/lib/db/schema/activities"
import { getCurrentUser } from "@/src/features/auth/functions"
import { eq, and } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { StravaRoutes } from "@/src/lib/db/schema/routes"
import z from "zod"
import { usersTable } from "@/src/lib/db/schema/users"

export async function getEventAttendees(eventId: string) {
  const attendees = await db
    .select({
      id: usersTable.id,
      name: usersTable.full_name,
    })
    .from(eventAttendees)
    .innerJoin(usersTable, eq(eventAttendees.user_id, usersTable.id))
    .where(eq(eventAttendees.event_id, eventId))

  return attendees
}

export async function joinEvent(eventId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const [event] = await db.select().from(events).where(eq(events.id, eventId))
  if (!event) throw new Error("Event not found")

  await db.transaction(async (tx) => {
    const [newWorkout] = await tx
      .insert(plannedWorkouts)
      .values({
        user_id: user.id,
        name: `Group Ride: ${event.title}`,
        description: event.description,
        type: "GroupRide",
        start_date_local: event.start_time,
        provider_activity_id: `club_event_${eventId}_${user.id}`,
      })
      .returning()

    await tx.insert(eventAttendees).values({
      event_id: eventId,
      user_id: user.id,
      linked_planned_workout_id: newWorkout.id,
    })
  })

  // idk? kanske onödigt?
  revalidatePath("/dashboard")
  revalidatePath("/events")
}

export async function leaveEvent(eventId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  await db.transaction(async (tx) => {
    // Delete the event attendee entry
    await tx
      .delete(eventAttendees)
      .where(
        and(
          eq(eventAttendees.event_id, eventId),
          eq(eventAttendees.user_id, user.id),
        ),
      )

    // Delete the associated planned workout
    await tx
      .delete(plannedWorkouts)
      .where(
        eq(
          plannedWorkouts.provider_activity_id,
          `club_event_${eventId}_${user.id}`,
        ),
      )
  })

  revalidatePath("/dashboard")
  revalidatePath("/events")
}

export async function createEvent(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const rawData = {
    created_by: user.id,
    title: formData.get("title"),
    description: formData.get("description"),
    start_time: new Date(formData.get("startTime") as string).toISOString(),
    meeting_point: formData.get("meetingPoint"),
    route_id: formData.get("routeId"),
    target_speed_kph: formData.get("targetSpeedKph"),
  }

  let parsedData = insertEventSchema.safeParse(rawData)

  if (!parsedData.success) {
    return { error: z.treeifyError(parsedData.error) }
  }

  const newEvent = await db.insert(events).values(parsedData.data).returning()

  console.log(newEvent)

  // idk? kanske onödigt?
  revalidatePath("/dashboard")
  revalidatePath("/events")
}

export async function getEvents() {
  const fetchedEvents = await db.select().from(events)
  return fetchedEvents
}

export async function getEvent(eventId: string) {
  const [event] = await db.select().from(events).where(eq(events.id, eventId))
  return event
}

export async function getRoute(routeId: string) {
  const [route] = await db
    .select()
    .from(StravaRoutes)
    .where(eq(StravaRoutes.id, routeId))
  return route
}

export async function getUserRoutes() {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const routes = await db
    .select()
    .from(StravaRoutes)
    .where(eq(StravaRoutes.user_id, user.id))
  return routes
}
