"use client"

import { useState } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { groupActivitiesByWeek, calculateWeekStats } from "./functions"
import { DashboardHeader } from "./components/DashboardHeader"
import { WeekSection } from "./components/WeekSection"
import { useGetUnifiedWorkouts } from "../hooks/useGetUnifiedWorkouts"

type DashboardProps = {
  layoutState?: string
}

export enum LayoutOptions {
  Grid = "grid",
  Calender = "calendar",
}

export default function Dashboard({ layoutState }: DashboardProps) {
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

  const { data: workouts, isLoading, isError } = useGetUnifiedWorkouts()

  if (isLoading) return <div className="p-8">Loading ...</div>

  if (isError) return <div className="p-8">Error Loading ...</div>

  const { groupedData, sortedWeeks } = workouts
    ? groupActivitiesByWeek(workouts)
    : { groupedData: {}, sortedWeeks: [] }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-8xl mx-auto space-y-6">
        <DashboardHeader layout={layout} setLayout={handleSetLayout} />

        {sortedWeeks.map((weekKey) => {
          const weekData = groupedData[weekKey]
          const stats = calculateWeekStats(weekKey, weekData.workouts)

          return (
            <WeekSection
              key={weekKey}
              workouts={weekData.workouts}
              layout={layout}
              stats={stats}
            />
          )
        })}
      </div>
    </main>
  )
}
