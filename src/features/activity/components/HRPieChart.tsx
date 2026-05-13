"use client"

import * as React from "react"
import { Label, Pie, PieChart } from "recharts"
import { ChartLegend, ChartLegendContent } from "@/src/components/ui/chart"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/src/components/ui/chart"
import { useQuery } from "@tanstack/react-query"
import { getActivityStreams } from "@/src/features/dashboard/actions"
import { useUser } from "../../auth/hooks/use-user"
import { ZonePieChart } from "./ZonePieChart"

const chartConfig = {
  minutes: {
    label: "Minutes",
  },
  zone_1: {
    label: "Zone 1",
    color: "var(--hr_zone_1)",
  },
  zone_2: {
    label: "Zone 2",
    color: "var(--hr_zone_2)",
  },
  zone_3: {
    label: "Zone 3",
    color: "var(--hr_zone_3)",
  },
  zone_4: {
    label: "Zone 4",
    color: "var(--hr_zone_4)",
  },
  zone_5: {
    label: "Zone 5",
    color: "var(--hr_zone_5)",
  },
} satisfies ChartConfig

type HRPieCharProps = {
  activityId: string
}

export function HRPieChart({ activityId }: HRPieCharProps) {
  const user = useUser()

  const userInfo = user?.userInfo.power_zones

  const {
    data: streams,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["streams", activityId],
    queryFn: () => getActivityStreams(activityId),
  })

  if (isLoading)
    return (
      <div className="text-sm text-slate-400">Loading heart rate data...</div>
    )
  if (isError)
    return (
      <div className="text-sm text-red-500">
        Failed to load heart rate data.
      </div>
    )

  const hrStream = streams?.find((s) => s.type === "heartrate")
  if (!hrStream || !hrStream.data || hrStream.data.length === 0) {
    return (
      <div className="text-sm text-slate-400">
        No heart rate data available for this activity.
      </div>
    )
  }

  const zones = {
    zone_1: 0,
    zone_2: 0,
    zone_3: 0,
    zone_4: 0,
    zone_5: 0,
  }

  hrStream.data.map((hr) => {
    if (hr < 120) zones["zone_1"]++
    else if (hr < 140) zones["zone_2"]++
    else if (hr < 160) zones["zone_3"]++
    else if (hr < 180) zones["zone_4"]++
    else zones["zone_5"]++
  })

  const avgHR = Math.round(
    hrStream.data.reduce((total, curr) => {
      return (total += curr)
    }, 0) / hrStream.data.length,
  )

  const chartData = Object.entries(zones).map(([name, count], index) => ({
    name,
    minutes: Math.round(count / 60),
    fill: `var(--hr_zone_${index + 1}`,
  }))

  console.log(chartData)

  return (
    <ZonePieChart
      chartData={chartData}
      chartConfig={chartConfig}
      type={"HR"}
      avgStat={avgHR}
    />
  )
}
