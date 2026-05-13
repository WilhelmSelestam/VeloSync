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

type ZonePieCharProps = {
  chartData: {
    name: string
    minutes: number
    fill: string
  }[]
  chartConfig: ChartConfig
  avgStat: number
  type: string
}

export function ZonePieChart({
  chartData,
  chartConfig,
  avgStat,
  type,
}: ZonePieCharProps) {
  return (
    <Card className="flex flex-col rounded-xl">
      <CardHeader className="items-center pb-0">
        <CardTitle>{type} Zone Distrubution</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square min-h-[250px] w-full max-w-[250px]"
        >
          <PieChart>
            <ChartLegend
              layout="vertical"
              verticalAlign="middle"
              align="right"
              content={
                <ChartLegendContent className="flex-col items-start gap-2" />
              }
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />

            <Pie
              data={chartData}
              dataKey="minutes"
              nameKey="name"
              innerRadius="50%"
              strokeWidth={5}
            >
              <Label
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
                          x={viewBox.cx - 28}
                          y={viewBox.cy + 0}
                          className="fill-foreground text-2xl font-bold"
                        >
                          {avgStat}
                        </tspan>
                        <tspan
                          x={viewBox.cx - 28}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Avg {type}
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      {/* <CardFooter className="flex-col gap-2 text-sm"></CardFooter> */}
    </Card>
  )
}
