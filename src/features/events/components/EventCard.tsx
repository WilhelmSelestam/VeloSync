"use client"

import { useState } from "react"
import { Button } from "@/src/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Event } from "@/src/lib/db/schema/events"
import { useRouter } from "next/navigation"
import { useGetRoute } from "../hooks/useGetRoute"
import {
  useGetEventAttendees,
  useJoinEvent,
  useLeaveEvent,
} from "../hooks/useEventIntegrations"
import { useUser } from "@/src/features/auth/hooks/useUser"
import { Workout } from "../../workout"

import { useGetEvent } from "../hooks/useGetEvent"

type GroupRide = Extract<Workout, { status: "planned"; type: "GroupRide" }>

type EventCardProps = {
  event?: Event
  workout?: GroupRide
}

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m` // ${seconds}s
  }
  return `${minutes}m`
}

export function EventCard({ event: passedEvent, workout }: EventCardProps) {
  const router = useRouter()
  const user = useUser()

  const eventIdToFetch = workout?.eventId || passedEvent?.id || ""
  
  const { data: fetchedEvent, isLoading: isEventLoading } = useGetEvent(eventIdToFetch, {
    enabled: !passedEvent && !!workout?.eventId,
  })

  const event = passedEvent || fetchedEvent

  const { mutate: joinEvent, isPending: isJoining } = useJoinEvent()
  const { mutate: leaveEvent, isPending: isLeaving } = useLeaveEvent()
  const { data: attendees, isLoading: isLoadingAttendees } =
    useGetEventAttendees(event?.id || "")

  const { data: route, isLoading, isError } = useGetRoute(event?.route_id || "")

  if (isEventLoading || isLoading) return <div className="p-8">Loading ...</div>

  if (!event) return <div className="p-8">Event not found.</div>

  if (isError || !route)
    return <div className="p-8">Error Loading Route...</div>

  const distanceKm = route.distance / 1000
  const durationInSeconds = (distanceKm / event.target_speed_kph) * 3600
  const isJoined = attendees?.some((a) => a.id === user.userInfo.id)

  return (
    <>
      <Card className="w-full rounded-md max-w-400px flex flex-row hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300 cursor-pointer">
        <div className="flex flex-col grow">
          <CardHeader>
            <CardTitle className="text-lg line-clamp-1" title={event.title}>
              {event.title}
            </CardTitle>
          </CardHeader>

          <CardContent className="grow">
            <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm pt-2 pb-2">
              <div className="flex flex-col">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  Distance
                </span>
                <span className="font-medium text-slate-800">
                  {distanceKm.toFixed(1)} km
                </span>
              </div>

              <div className="flex flex-col">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  Time
                </span>
                <span className="font-medium text-slate-800">
                  {formatDuration(durationInSeconds)}
                </span>
              </div>

              <div className="flex flex-col">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  Target Speed
                </span>
                <span className="font-medium text-slate-800">
                  {event.target_speed_kph} km/h
                </span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="align-center items-center ml-auto mr-auto flex flex-col w-full">
            <div className="pb-5 w-full">
              {isJoined ? (
                <Button
                  className="w-full"
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    leaveEvent(event.id)
                  }}
                  disabled={isLeaving}
                >
                  {isLeaving ? "Leaving..." : "Leave Event"}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    joinEvent(event.id)
                  }}
                  disabled={isJoining}
                >
                  {isJoining ? "Joining..." : "Join Ride"}
                </Button>
              )}
            </div>

            <div className="pb-5 w-full">
              <h3 className="font-semibold text-slate-700">
                Attendees ({attendees?.length || 0})
              </h3>

              {isLoadingAttendees ? (
                <p className="text-sm text-slate-500">Loading attendees...</p>
              ) : (
                <ul className="flex -space-x-2 overflow-hidden px-2">
                  {attendees?.map((attendee) => {
                    const initial = (attendee.name || "A")[0].toUpperCase()
                    return (
                      <li
                        key={attendee.id}
                        title={attendee.name || "Anonymous Cyclist"}
                        className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 border-2 border-white text-xs font-medium text-slate-600 shadow-sm"
                      >
                        {initial}
                      </li>
                    )
                  })}
                  {attendees?.length === 0 && (
                    <p className="text-sm text-slate-500 italic pl-2">
                      No one has joined yet. Be the first!
                    </p>
                  )}
                </ul>
              )}
            </div>
            <div className="w-full">
              <Button
                variant="outline"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation()
                  router.push(`/events/${event.id}`)
                }}
              >
                View Details
              </Button>
            </div>
          </CardFooter>
        </div>
      </Card>
    </>
  )
}
