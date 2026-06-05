"use client"

import * as React from "react"
import { Pie, PieChart } from "recharts"

import {
  Card,
  CardContent,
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
import { getActivityStreams } from "@/src/features/workout"
import { useUser } from "@/src/features/auth/hooks/useUser"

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

type ZoneHistogramPieCharProps = {
  activityId: string
}

export function ZoneHistogramPieChart({
  activityId,
}: ZoneHistogramPieCharProps) {
  const user = useUser()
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

  const avg_hr = Math.round(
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
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>HR Zone Distrubution</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square min-h-37.5 w-full max-w-62.5"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="minutes"
              nameKey="name"
              innerRadius="0%"
              strokeWidth={5}
            >
              {/* <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="hidden md:block"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-2xl font-bold"
                        >
                          {avg_hr}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Avg HR
                        </tspan>
                      </text>
                    )
                  }
                }}
              /> */}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-foreground">{avg_hr}</span>
          <span className="text-sm text-muted-foreground">Avg HR</span>
        </div>
      </CardContent>
      {/* <CardFooter className="flex-col gap-2 text-sm"></CardFooter> */}
    </Card>
  )
}
