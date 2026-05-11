"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { getRecentActivities } from "@/src/features/dashboard/actions"
import { groupActivitiesByWeek, calculateWeekStats } from "./functions"
import { DashboardHeader } from "./components/DashboardHeader"
import { WeekSection } from "./components/WeekSection"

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

  const { groupedActivities, sortedWeeks } = activities
    ? groupActivitiesByWeek(activities)
    : { groupedActivities: {}, sortedWeeks: [] }

  // console.log(groupedActivities)

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-8xl mx-auto space-y-6">
        <DashboardHeader layout={layout} setLayout={setLayout} />

        {sortedWeeks.map((weekKey) => {
          const weekActivities = groupedActivities[weekKey]
          const stats = calculateWeekStats(weekKey, weekActivities)

          return (
            <WeekSection
              key={weekKey}
              activities={weekActivities}
              layout={layout}
              stats={stats}
            />
          )
        })}
      </div>
    </main>
  )
}
