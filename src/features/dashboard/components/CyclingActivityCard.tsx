"use client"

import { useState } from "react"
import { Button } from "@/src/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Activity } from "@/src/lib/db/schema/activities"
import { useRouter, useSearchParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { getActivityStreams } from "@/src/features/dashboard/actions"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ZoneHistogramPieChart } from "./ZoneHistogramPieChart"

type CyclingActivityCardProps = {
  activityData: Activity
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

export function CyclingActivityCard({
  activityData,
}: CyclingActivityCardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isExpanded, setIsExpanded] = useState(false)

  const params = new URLSearchParams(searchParams.toString())
  params.set("activityId", activityData.id)

  const distanceKm = (activityData.distance / 1000).toFixed(0)
  const speedKmh = (activityData.average_speed * 3.6).toFixed(1)

  const activitySearchParam = "/activity/" + activityData.name

  return (
    <Card
      className={`w-full rounded-md max-w-400px flex flex-col hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300 cursor-pointer ${
        isExpanded
          ? "row-span-2 col-span-full md:col-span-2 max-w-none hover:scale-100"
          : ""
      }`}
      onClick={(e) => {
        // Prevent click from bubbling if clicking on the button
        if ((e.target as HTMLElement).closest("button")) return
        setIsExpanded(!isExpanded)
      }}
    >
      <div className="flex flex-col grow">
        <CardHeader>
          <CardTitle className="text-lg line-clamp-1" title={activityData.name}>
            {activityData.name}
          </CardTitle>
          {/* <CardDescription className="line-clamp-2 min-h-10">
            {activityData.description || "No description provided."}
          </CardDescription> */}
        </CardHeader>

        <CardContent className="grow">
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Distance
              </span>
              <span className="font-medium text-slate-800">
                {distanceKm} km
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Time
              </span>
              <span className="font-medium text-slate-800">
                {formatDuration(activityData.moving_time)}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Avg Power
              </span>
              <span className="font-medium text-slate-800 px-2 py-0.5 bg-orange-100 rounded-md w-fit">
                {Math.round(activityData.average_power)} W
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Norm Power
              </span>
              <span className="font-medium text-slate-800 px-2 py-0.5 bg-orange-100 rounded-md w-fit">
                {Math.round(activityData.normalized_power)} W
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Avg HR
              </span>
              <span className="font-medium text-slate-800 px-2 py-0.5 bg-red-100 rounded-md w-fit">
                {Math.round(activityData.average_heartrate)} bpm
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Avg Speed
              </span>
              <span className="font-medium text-slate-800">
                {speedKmh} km/h
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter>
          <Button
            variant="outline"
            className="w-full"
            onClick={(e) => {
              e.stopPropagation()
              router.push(activitySearchParam + "?" + params.toString())
            }}
          >
            View Details
          </Button>
        </CardFooter>
      </div>

      {isExpanded && (
        <div className="w-full px-6 pb-6">
          <hr className="mb-4 text-slate-200" />
          {/* <h4 className="text-sm font-semibold text-slate-600 mb-2">
            Time in Heart Rate Zones
          </h4> */}
          <ZoneHistogramPieChart activityId={activityData.id} />
        </div>
      )}
    </Card>
  )
}
