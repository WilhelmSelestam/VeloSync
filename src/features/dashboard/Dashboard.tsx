"use client"

import { useState } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { groupActivitiesByWeek, calculateWeekStats } from "./functions"
import Link from "next/link"
import { DashboardHeader } from "./components/DashboardHeader"
import { WeekSection } from "./components/WeekSection"
import { useGetUnifiedWorkouts } from "./hooks/useGetUnifiedWorkouts"
import { CreatePlannedWorkoutForm } from "../workout/components/CreatePlannedWorkoutForm"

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

  const { data: workouts, isLoading, error: isError } = useGetUnifiedWorkouts()

  if (isLoading) return <div className="p-8">Loading ...</div>

  if (isError) return <div className="p-8">Error Loading ...</div>

  const { groupedData, sortedWeeks } = workouts
    ? groupActivitiesByWeek(workouts)
    : { groupedData: {}, sortedWeeks: [] }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-8xl mx-auto space-y-6">
        <DashboardHeader layout={layout} setLayout={handleSetLayout} />
        <CreatePlannedWorkoutForm />

        {sortedWeeks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-800 mb-2">
              No activities found
            </h2>
            <p className="text-slate-500 mb-6 max-w-md text-center">
              It looks like you do not have any activities yet. Connect your
              integrations to sync your past activities or create a new one.
            </p>
            <Link
              href="/profile"
              className="inline-flex items-center justify-center px-4 py-2 bg-slate-900 text-white rounded-md font-medium hover:bg-slate-800 transition-colors"
            >
              Go to Profile
            </Link>
          </div>
        ) : (
          sortedWeeks.map((weekKey) => {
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
          })
        )}
      </div>
    </main>
  )
}
