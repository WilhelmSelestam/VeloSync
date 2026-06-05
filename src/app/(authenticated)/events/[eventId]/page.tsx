import {
  getEvent,
  getRoute,
  getEventAttendees,
} from "@/src/features/events/actions"
import { EventDetails } from "@/src/features/events/components/EventDetails"

export default async function EventPage({
  params,
}: {
  params: Promise<{ eventId: string }>
}) {
  const { eventId } = await params
  const event = await getEvent(eventId)

  if (!event) {
    return <main className="p-8">Event not found</main>
  }

  const route = event.route_id ? await getRoute(event.route_id) : null
  const attendees = await getEventAttendees(event.id)

  return (
    <EventDetails event={event} route={route} attendees={attendees} />
  )
}
