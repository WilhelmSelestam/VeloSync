"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { getRecentActivities } from "@/src/features/dashboard/actions"
import { ActivityCard } from "./components/ActivityCard"
import { groupActivitiesByWeek } from "./functions"

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h > 0 ? `${h}h ` : ""}${m}m`
}

export default function Dashboard() {
  const [layout, setLayout] = useState<"grid" | "calendar">("grid")

  const {
    data: activities,
    isLoading: isLoadingActivities,
    isError: isActivitiesError,
  } = useQuery({
    queryKey: ["activities"],
    queryFn: getRecentActivities,
  })

  if (isLoadingActivities)
    return <div className="p-8">Loading activities...</div>

  if (isActivitiesError)
    return <div className="p-8">Error Loading activities...</div>

  const { grouped, sortedWeeks } = activities
    ? groupActivitiesByWeek(activities)
    : { grouped: {}, sortedWeeks: [] }

  console.log(grouped)
  console.log(sortedWeeks)

  return (
    <main className="min-h-screen p-8 bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="mb-8 border-b pb-4 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-slate-800">
            Activity Dashboard
          </h1>
          <div className="flex bg-slate-200 p-1 rounded-md">
            <button
              onClick={() => setLayout("grid")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                layout === "grid"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setLayout("calendar")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                layout === "calendar"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Calendar
            </button>
          </div>
        </header>

        {sortedWeeks.map((weekKey) => {
          const weekActivities = grouped[weekKey]
          const firstDayOfWeekDisplay = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
          }).format(new Date(weekKey))

          const lastDayOfWeek = new Date(weekKey)
          lastDayOfWeek.setDate(lastDayOfWeek.getDate() + 6)
          const endOfWeekDayDisplay = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }).format(lastDayOfWeek)

          const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
          const weekActivitiesDayMap: Record<number, typeof weekActivities> = {
            0: [],
            1: [],
            2: [],
            3: [],
            4: [],
            5: [],
            6: [],
          }

          let totalDuration = 0
          let totalDistance = 0
          let totalIntensityHr = 0
          let totalActivitiesWithHr = 0
          let totalIntensityPower = 0
          let totalActivitiesWithPower = 0

          weekActivities.forEach((activity) => {
            const d = new Date(activity.start_date_local || new Date())
            const jsDay = d.getDay()
            const idx = jsDay === 0 ? 6 : jsDay - 1
            weekActivitiesDayMap[idx].push(activity)

            totalDuration += activity.moving_time || 0
            totalDistance += activity.distance || 0

            if (activity.average_heartrate) {
              totalIntensityHr += activity.average_heartrate
              totalActivitiesWithHr++
            }
            if (activity.average_power) {
              totalIntensityPower += activity.average_power
              totalActivitiesWithPower++
            }
          })

          const avgHr =
            totalActivitiesWithHr > 0
              ? Math.round(totalIntensityHr / totalActivitiesWithHr)
              : 0
          const avgPower =
            totalActivitiesWithPower > 0
              ? Math.round(totalIntensityPower / totalActivitiesWithPower)
              : 0

          return (
            <section key={weekKey} className="mb-10">
              <div className="flex items-center justify-between mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-slate-600">
                  {firstDayOfWeekDisplay + " - " + endOfWeekDayDisplay}
                </h2>
                {layout === "calendar" && (
                  <div className="flex gap-4 text-sm text-slate-500 font-medium">
                    <span>{weekActivities.length} activities</span>
                    <span>{(totalDistance / 1000).toFixed(1)} km</span>
                    <span>{formatDuration(totalDuration)}</span>
                    {avgPower > 0 && <span>Avg {avgPower} W</span>}
                    {avgHr > 0 && <span>Avg {avgHr} bpm</span>}
                  </div>
                )}
              </div>

              {layout === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {weekActivities.map((activity) => (
                    <ActivityCard key={activity.id} activityData={activity} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-4">
                  {daysOfWeek.map((dayName, idx) => (
                    <div key={dayName} className="flex flex-col gap-2">
                      <div className="text-center font-semibold text-slate-500 text-sm mb-2">
                        {dayName}
                      </div>
                      {weekActivitiesDayMap[idx].length === 0 ? (
                        <div className="h-24 bg-slate-100 rounded-md border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs text-center p-2">
                          Rest
                        </div>
                      ) : (
                        weekActivitiesDayMap[idx].map((activity) => (
                          <div
                            key={activity.id}
                            className="scale-90 origin-top"
                          >
                            <ActivityCard activityData={activity} />
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </main>
  )
}
