"use client"

import { useState } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { groupActivitiesByWeek, calculateWeekStats } from "./functions"
import { DashboardHeader } from "./components/DashboardHeader"
import { WeekSection } from "./components/WeekSection"
import { useGetRecentActivities } from "../hooks/useGetRecentActivities"

type DashboardProps = {
  layoutState?: string
}

export enum LayoutOptions {
  Grid = "grid",
  Calender = "calendar",
}

export default function Dashboard({ layoutState }: DashboardProps) {
  // Validate the incoming string against our enum, default to Grid
  const initialLayout = Object.values(LayoutOptions).includes(
    layoutState as LayoutOptions,
  )
    ? (layoutState as LayoutOptions)
    : LayoutOptions.Calender

  const [layout, setLayout] = useState<LayoutOptions>(initialLayout)

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleSetLayout = (newLayout: LayoutOptions) => {
    setLayout(newLayout)
    const params = new URLSearchParams(searchParams?.toString())
    params.set("layout", newLayout)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const { activities, isLoadingActivities, isActivitiesError } =
    useGetRecentActivities()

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
        <DashboardHeader layout={layout} setLayout={handleSetLayout} />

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
