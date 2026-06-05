"use client"

import { type ChartConfig } from "@/src/components/ui/chart"
import { useQuery } from "@tanstack/react-query"
import { getActivityStreams } from "@/src/features/workout"
import { useUser } from "../../auth/hooks/useUser"
import {
  ZonePieChart,
  ZonePieChartSkeleton,
  ZonePieChartMessage,
} from "./ZonePieChart"
import { useGetPowerStream } from "../hooks/useGetPowerStream"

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

  const {
    stream: powerStream,
    isLoading,
    isError,
  } = useGetPowerStream(activityId)

  if (isLoading) return <ZonePieChartSkeleton type="Power" />
  if (isError)
    return (
      <ZonePieChartMessage
        type="Power"
        message="Failed to load power data."
        error={true}
      />
    )

  if (!powerStream || !powerStream.data || powerStream.data.length === 0) {
    return (
      <ZonePieChartMessage
        type="Power"
        message="No power data available for this activity."
      />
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

  const userPowerZones = user?.userInfo.power_zones
  const ftp = user?.userInfo.cycling_ftp
  const powerZones =
    userPowerZones && userPowerZones.length >= 6
      ? userPowerZones.slice(0, 6)
      : ftp
      ? [0.55, 0.75, 0.90, 1.05, 1.20, 1.50].map((pct) => Math.round(pct * ftp))
      : [138, 188, 225, 263, 300, 375]

  powerStream.data.map((power) => {
    if (power < powerZones[0]) zones["zone_1"]++
    else if (power < powerZones[1]) zones["zone_2"]++
    else if (power < powerZones[2]) zones["zone_3"]++
    else if (power < powerZones[3]) zones["zone_4"]++
    else if (power < powerZones[4]) zones["zone_5"]++
    else if (power < powerZones[5]) zones["zone_6"]++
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
