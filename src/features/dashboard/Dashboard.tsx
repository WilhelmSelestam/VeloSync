"use client"

import { useQuery } from "@tanstack/react-query"
import { getRecentActivities } from "@/src/features/dashboard/actions"
import { ActivityCard } from "./components/ActivityCard"
import { groupActivitiesByWeek } from "./functions"

export default function Dashboard() {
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
        <header className="mb-8 border-b pb-4">
          <h1 className="text-3xl font-extrabold text-slate-800">
            Activity Dashboard
          </h1>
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

          return (
            <section key={weekKey} className="mb-10">
              <h2 className="text-xl font-bold text-slate-600 mb-4 border-b pb-2">
                {firstDayOfWeekDisplay + " - " + endOfWeekDayDisplay}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {weekActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activityData={{
                      name: activity.name || "Unnamed Activity",
                      id: activity.id,
                      duration: activity.moving_time || 0,
                      start_date_local: activity.start_date_local || "",
                      average_heartrate: activity.average_heartrate || 0,
                      average_power: activity.average_power || 0,
                      normalized_power: activity.normalized_power || 0,
                      average_speed: activity.average_speed || 0,
                      distance: activity.distance || 0,
                      moving_time: activity.moving_time || 0,
                      description: activity.description || "",
                    }}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </main>
  )
}
