"use client"

import { type ChartConfig } from "@/src/components/ui/chart"
import { useUser } from "../../auth/hooks/useUser"
import {
  ZonePieChart,
  ZonePieChartSkeleton,
  ZonePieChartMessage,
} from "./ZonePieChart"
import { useGetActivityStreams } from "../hooks/useGetActivityStreams"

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

  const { streams, isLoading, isError } = useGetActivityStreams(activityId)

  if (isLoading) return <ZonePieChartSkeleton type="HR" />
  if (isError)
    return (
      <ZonePieChartMessage
        type="HR"
        message="Failed to load heart rate data."
        error={true}
      />
    )

  const hrStream = streams?.find((s) => s.type === "heartrate")
  if (!hrStream || !hrStream.data || hrStream.data.length === 0) {
    return (
      <ZonePieChartMessage
        type="HR"
        message="No heart rate data available for this activity."
      />
    )
  }

  const zones = {
    zone_1: 0,
    zone_2: 0,
    zone_3: 0,
    zone_4: 0,
    zone_5: 0,
  }
  const userHRZones = user?.userInfo.hearrate_zones
  const lthr = user?.userInfo.threashold_heartrate
  const HRZones =
    userHRZones && userHRZones.length >= 4
      ? userHRZones.slice(0, 4)
      : lthr
      ? [0.68, 0.83, 0.94, 1.05].map((pct) => Math.round(pct * lthr))
      : [120, 140, 160, 180]

  hrStream.data.map((hr) => {
    if (hr < HRZones[0]) zones["zone_1"]++
    else if (hr < HRZones[1]) zones["zone_2"]++
    else if (hr < HRZones[2]) zones["zone_3"]++
    else if (hr < HRZones[3]) zones["zone_4"]++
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
