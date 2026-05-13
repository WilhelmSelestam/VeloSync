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
    color: "var(--power_zone_1)",
  },
  zone_2: {
    label: "Zone 2",
    color: "var(--power_zone_2)",
  },
  zone_3: {
    label: "Zone 3",
    color: "var(--power_zone_3)",
  },
  zone_4: {
    label: "Zone 4",
    color: "var(--power_zone_4)",
  },
  zone_5: {
    label: "Zone 5",
    color: "var(--power_zone_5)",
  },
  zone_6: {
    label: "Zone 6",
    color: "var(--power_zone_6)",
  },
  zone_7: {
    label: "Zone 7",
    color: "var(--power_zone_7)",
  },
} satisfies ChartConfig

type PowerPieCharProps = {
  activityId: string
}

export function PowerPieChart({ activityId }: PowerPieCharProps) {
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
    return <div className="text-sm text-slate-400">Loading power data...</div>
  if (isError)
    return (
      <div className="text-sm text-red-500">Failed to load power data.</div>
    )

  const powerStream = streams?.find((s) => s.type === "watts")
  if (!powerStream || !powerStream.data || powerStream.data.length === 0) {
    return (
      <div className="text-sm text-slate-400">
        No power data available for this activity.
      </div>
    )
  }

  const zones = {
    zone_1: 0,
    zone_2: 0,
    zone_3: 0,
    zone_4: 0,
    zone_5: 0,
    zone_6: 0,
    zone_7: 0,
  }

  powerStream.data.map((power) => {
    if (power < 179) zones["zone_1"]++
    else if (power < 232) zones["zone_2"]++
    else if (power < 280) zones["zone_3"]++
    else if (power < 325) zones["zone_4"]++
    else if (power < 272) zones["zone_5"]++
    else if (power < 465) zones["zone_6"]++
    else zones["zone_7"]++
  })

  const avgPower = Math.round(
    powerStream.data.reduce((total, curr) => {
      return (total += curr)
    }, 0) / powerStream.data.length,
  )

  const chartData = Object.entries(zones).map(([name, count], index) => ({
    name,
    minutes: Math.round(count / 60),
    fill: `var(--power_zone_${index + 1}`,
  }))

  console.log(chartData)

  return (
    <ZonePieChart
      chartData={chartData}
      chartConfig={chartConfig}
      type={"Power"}
      avgStat={avgPower}
    />
  )
}
