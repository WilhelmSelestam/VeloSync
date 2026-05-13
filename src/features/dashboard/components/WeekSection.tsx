"use client"

import { Activity } from "@/src/lib/db/schema/activities"
import { CyclingActivityCard } from "./CyclingActivityCard"
import { WeightTrainingActivityCard } from "./WeightTrainingActivityCard"
import { RunningActivityCard } from "./RunningActivityCard"
import { ActivityWeekStats, formatDuration } from "../functions"
import { LayoutOptions } from "../Dashboard"

type WeekSectionProps = {
  activities: Activity[]
  layout: LayoutOptions
  stats: ActivityWeekStats
}

const ActivityCardComponents: Record<string, React.ElementType> = {
  Ride: CyclingActivityCard,
  WeightTraining: WeightTrainingActivityCard,
  Run: RunningActivityCard,
}

function WeekGridLayout({ activities }: { activities: Activity[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {activities.map((activity) => {
        const ActivityCard =
          ActivityCardComponents[activity.type] || CyclingActivityCard
        return <ActivityCard key={activity.id} activityData={activity} />
      })}
    </div>
  )
}

function WeekCalendarLayout({ activities }: { activities: Activity[] }) {
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  const weekActivitiesDayMap: Record<number, Activity[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  }

  activities.forEach((activity) => {
    const activityStartDay = new Date(
      activity.start_date_local || new Date(),
    ).getDay()
    const idx = activityStartDay === 0 ? 6 : activityStartDay - 1
    weekActivitiesDayMap[idx].push(activity)
  })

  return (
    <div className="grid grid-cols-7 gap-2">
      {daysOfWeek.map((dayName, idx) => (
        <div key={dayName} className="flex flex-col gap-2">
          <div className="text-center font-semibold text-slate-500 text-sm mb-2">
            {dayName}
          </div>
          {weekActivitiesDayMap[idx].length === 0 ? (
            <div className="h-24 bg-slate-100 rounded-md border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs text-center p-2 scale-90 origin-top">
              Rest
            </div>
          ) : (
            weekActivitiesDayMap[idx].map((activity) => {
              const ActivityCard =
                ActivityCardComponents[activity.type] || CyclingActivityCard
              return (
                <div key={activity.id} className="scale-90 origin-top">
                  <ActivityCard activityData={activity} />
                </div>
              )
            })
          )}
        </div>
      ))}
    </div>
  )
}

export function WeekSection({ activities, layout, stats }: WeekSectionProps) {
  const { startDate, endDate, summary } = stats

  return (
    <section className="mb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 border-b pb-2 gap-2">
        <h2 className="text-xl font-bold text-slate-600">
          {startDate} - {endDate}
        </h2>
        {layout === LayoutOptions.Calender && (
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
            <span>{activities.length} activities</span>
            <span>{(summary.totalDistance / 1000).toFixed(1)} km</span>
            <span>{formatDuration(summary.totalDuration)}</span>
            {summary.avgPower > 0 && <span>Avg {summary.avgPower} W</span>}
            {summary.avgHr > 0 && <span>Avg {summary.avgHr} bpm</span>}
          </div>
        )}
      </div>

      {layout === LayoutOptions.Grid && (
        <WeekGridLayout activities={activities} />
      )}
      {layout === LayoutOptions.Calender && (
        <WeekCalendarLayout activities={activities} />
      )}
    </section>
  )
}
