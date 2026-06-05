import { Event } from "@/src/lib/db/schema/events"
import { StravaRoute } from "@/src/lib/db/schema/routes"
import WorkoutMapClient from "@/src/features/workout/components/WorkoutMapClient"
import polyline from "@mapbox/polyline"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"

type Attendee = {
  id: string
  name: string
}

interface EventDetailsProps {
  event: Event
  route: StravaRoute | null
  attendees: Attendee[]
}

export function EventDetails({ event, route, attendees }: EventDetailsProps) {
  const distanceKm = route ? route.distance / 1000 : 0
  const durationInSeconds = route
    ? (distanceKm / event.target_speed_kph) * 3600
    : 0
  const hours = Math.floor(durationInSeconds / 3600)
  const minutes = Math.floor((durationInSeconds % 3600) / 60)
  const formatDuration = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`

  const latlngStream = route?.polyline ? polyline.decode(route.polyline) : []

  return (
    <main className="p-8 max-w-5xl mx-auto flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">{event.title}</h1>
        {event.description && (
          <p className="text-slate-600 max-w-2xl">{event.description}</p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                <div className="flex flex-col">
                  <span className="text-slate-500 text-xs font-semibold uppercase">
                    Meeting Point
                  </span>
                  <span className="font-medium text-slate-800">
                    {event.meeting_point || "TBD"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500 text-xs font-semibold uppercase">
                    Start Time
                  </span>
                  <span className="font-medium text-slate-800">
                    {new Date(event.start_time).toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500 text-xs font-semibold uppercase">
                    Distance
                  </span>
                  <span className="font-medium text-slate-800">
                    {distanceKm.toFixed(1)} km
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500 text-xs font-semibold uppercase">
                    Est. Time
                  </span>
                  <span className="font-medium text-slate-800">
                    {formatDuration}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500 text-xs font-semibold uppercase">
                    Target Speed
                  </span>
                  <span className="font-medium text-slate-800">
                    {event.target_speed_kph} km/h
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attendees ({attendees.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {attendees.map((a) => (
                  <li key={a.id} className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 text-xs font-medium text-slate-600 border border-slate-300">
                      {(a.name || "A")[0].toUpperCase()}
                    </div>
                    <span className="text-slate-800 font-medium">
                      {a.name || "Anonymous Cyclist"}
                    </span>
                  </li>
                ))}
                {attendees.length === 0 && (
                  <li className="text-slate-500 italic">No attendees yet.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Route</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <WorkoutMapClient latlngStream={latlngStream} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
