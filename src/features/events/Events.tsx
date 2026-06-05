"use client"

import { useGetEvents } from "./hooks/useGetEvents"
import { EventCard } from "./components/EventCard"
import { formatDuration } from "../dashboard/functions"
import { Event } from "@/src/lib/db/schema/events"
import { CreateEventForm } from "./components/CreateEventForm"

type ActivityWeekStats = {
  startDate: string
  endDate: string
}

type WeekSectionProps = {
  events: Event[]
  stats: ActivityWeekStats
}

type DayData = {
  events: Event[]
}

function WeekCalendarLayout({ events }: { events: Event[] }) {
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  const weekDataDayMap: Record<number, DayData> = {
    0: { events: [] },
    1: { events: [] },
    2: { events: [] },
    3: { events: [] },
    4: { events: [] },
    5: { events: [] },
    6: { events: [] },
  }

  events.forEach((event) => {
    const workoutStartDay = new Date(event.start_time).getDay()
    const idx = workoutStartDay === 0 ? 6 : workoutStartDay - 1
    weekDataDayMap[idx].events.push(event)
  })

  return (
    <div className="grid grid-cols-7 gap-2">
      {daysOfWeek.map((dayName, idx) => {
        const dayData = weekDataDayMap[idx]
        const hasAnyActivity = dayData.events.length > 0

        return (
          <div key={dayName} className="flex flex-col gap-2">
            <div className="text-center font-semibold text-slate-500 text-sm mb-2">
              {dayName}
            </div>
            {!hasAnyActivity ? (
              <div className="h-24 bg-slate-100 rounded-md border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs text-center p-2 scale-90 origin-top">
                No Event
              </div>
            ) : (
              <>
                {dayData.events.map((event) => {
                  return (
                    <div
                      key={`planned-${event.id}`}
                      className="scale-90 origin-top"
                    >
                      <EventCard event={event} />
                    </div>
                  )
                })}
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function WeekSection({ events, stats }: WeekSectionProps) {
  const { startDate, endDate } = stats
  return (
    <section className="mb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 border-b pb-2 gap-2">
        <h2 className="text-xl font-bold text-slate-600">
          {startDate} - {endDate}
        </h2>
        <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
          <span>{events.length} total</span>
          {/* <span>{(summary.totalDistance / 1000).toFixed(1)} km</span> */}
          {/* <span>{formatDuration(summary.totalDuration)}</span> */}
          {/* {summary.avgPower > 0 && <span>Avg {summary.avgPower} W</span>} */}
          {/* {summary.avgHr > 0 && <span>Avg {summary.avgHr} bpm</span>} */}
        </div>
      </div>

      <WeekCalendarLayout events={events} />
    </section>
  )
}

function groupActivitiesByWeek(events: Event[]) {
  const groupedData: Record<string, { events: Event[] }> = {}

  const getWeekKey = (date: Date) => {
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(new Date(date).setDate(diff))
    monday.setHours(0, 0, 0, 0)
    return monday.toISOString()
  }

  events.forEach((event) => {
    const weekKey = getWeekKey(new Date(event.start_time))
    if (!groupedData[weekKey]) {
      groupedData[weekKey] = { events: [] }
    }
    groupedData[weekKey].events.push(event)
  })

  const sortedWeeks = Object.keys(groupedData).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime(),
  )

  return { groupedData, sortedWeeks }
}

export default function Events() {
  const { data: events, isLoading, isError } = useGetEvents()

  if (isLoading) return <div className="p-8">Loading ...</div>

  if (isError) return <div className="p-8">Error Loading ...</div>

  const { groupedData, sortedWeeks } = events
    ? groupActivitiesByWeek(events)
    : { groupedData: {}, sortedWeeks: [] }

  return (
    <main className="min-h-screen p-8">
      <CreateEventForm />
      <div className="max-w-8xl mx-auto space-y-6">
        {sortedWeeks.map((weekKey) => {
          const weekData = groupedData[weekKey]

          const startDateObj = new Date(weekKey)
          const startDate = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
          }).format(startDateObj)

          const endDateObj = new Date(weekKey)
          endDateObj.setDate(endDateObj.getDate() + 6)
          const endDate = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }).format(endDateObj)
          const stats = { startDate, endDate }

          return (
            <WeekSection key={weekKey} events={weekData.events} stats={stats} />
          )
        })}
      </div>
    </main>
  )
}
