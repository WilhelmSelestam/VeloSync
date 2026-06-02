"use server"

import { db } from "@/src/lib/db"
import { clubEvents, eventAttendees } from "@/src/lib/db/schema/events"
import { plannedWorkouts } from "@/src/lib/db/schema/activities"
import { getCurrentUser } from "@/src/features/auth/functions"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function joinClubEvent(eventId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const [event] = await db
    .select()
    .from(clubEvents)
    .where(eq(clubEvents.id, eventId))
  if (!event) throw new Error("Event not found")

  await db.transaction(async (tx) => {
    const [newWorkout] = await tx
      .insert(plannedWorkouts)
      .values({
        user_id: user.id,
        name: `Group Ride: ${event.title}`,
        description: event.description,
        type: "cycling",
        start_date_local: event.start_time.toISOString(),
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
