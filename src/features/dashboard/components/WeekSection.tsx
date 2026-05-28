"use client"

import { Workout } from "@/src/features/types/workout"
import { CyclingActivityCard } from "./CyclingActivityCard"
import { CyclingPlannedActivityCard } from "./CyclingPlannedActivityCard"
import { WeightTrainingActivityCard } from "./WeightTrainingActivityCard"
import { RunningActivityCard } from "./RunningActivityCard"
import { ActivityWeekStats, formatDuration } from "../functions"
import { LayoutOptions } from "../Dashboard"

type WeekSectionProps = {
  workouts: Workout[]
  layout: LayoutOptions
  stats: ActivityWeekStats
}

const ActivityCardComponents: Record<string, React.ElementType> = {
  Ride: CyclingActivityCard,
  cycling: CyclingActivityCard,
  WeightTraining: WeightTrainingActivityCard,
  strength: WeightTrainingActivityCard,
  Run: RunningActivityCard,
  running: RunningActivityCard,
}

function WeekGridLayout({ workouts }: { workouts: Workout[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {workouts.map((workout) => {
        if (workout.status === "planned" && workout.type === "Ride") {
          return (
            <CyclingPlannedActivityCard
              key={`planned-${workout.id}`}
              workout={workout}
            />
          )
        } else {
          const ActivityCard =
            ActivityCardComponents[workout.type] || CyclingActivityCard
          return <ActivityCard key={workout.id} workout={workout} />
        }
      })}
    </div>
  )
}

type DayData = {
  workouts: Workout[]
}

function WeekCalendarLayout({ workouts }: { workouts: Workout[] }) {
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  const weekDataDayMap: Record<number, DayData> = {
    0: { workouts: [] },
    1: { workouts: [] },
    2: { workouts: [] },
    3: { workouts: [] },
    4: { workouts: [] },
    5: { workouts: [] },
    6: { workouts: [] },
  }

  workouts.forEach((workout) => {
    const workoutStartDay = workout.date.getDay()
    const idx = workoutStartDay === 0 ? 6 : workoutStartDay - 1
    weekDataDayMap[idx].workouts.push(workout)
  })

  return (
    <div className="grid grid-cols-7 gap-2">
      {daysOfWeek.map((dayName, idx) => {
        const dayData = weekDataDayMap[idx]
        const hasAnyActivity = dayData.workouts.length > 0

        return (
          <div key={dayName} className="flex flex-col gap-2">
            <div className="text-center font-semibold text-slate-500 text-sm mb-2">
              {dayName}
            </div>
            {!hasAnyActivity ? (
              <div className="h-24 bg-slate-100 rounded-md border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs text-center p-2 scale-90 origin-top">
                Rest
              </div>
            ) : (
              <>
                {dayData.workouts.map((workout) => {
                  if (workout.status === "planned" && workout.type === "Ride") {
                    return (
                      <div
                        key={`planned-${workout.id}`}
                        className="scale-90 origin-top"
                      >
                        <CyclingPlannedActivityCard workout={workout} />
                      </div>
                    )
                  } else {
                    const ActivityCard =
                      ActivityCardComponents[workout.type] ||
                      CyclingActivityCard
                    return (
                      <div key={workout.id} className="scale-90 origin-top">
                        <ActivityCard workout={workout} />
                      </div>
                    )
                  }
                })}
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function WeekSection({ workouts, layout, stats }: WeekSectionProps) {
  const { startDate, endDate, summary } = stats

  return (
    <section className="mb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 border-b pb-2 gap-2">
        <h2 className="text-xl font-bold text-slate-600">
          {startDate} - {endDate}
        </h2>
        {layout === LayoutOptions.Calender && (
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
            <span>{workouts.length} total</span>
            <span>{(summary.totalDistance / 1000).toFixed(1)} km</span>
            <span>{formatDuration(summary.totalDuration)}</span>
            {summary.avgPower > 0 && <span>Avg {summary.avgPower} W</span>}
            {summary.avgHr > 0 && <span>Avg {summary.avgHr} bpm</span>}
          </div>
        )}
      </div>

      {layout === LayoutOptions.Grid && <WeekGridLayout workouts={workouts} />}
      {layout === LayoutOptions.Calender && (
        <WeekCalendarLayout workouts={workouts} />
      )}
    </section>
  )
}
