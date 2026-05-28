"use client"

import { Label, Pie, PieChart } from "recharts"
import { ChartLegend, ChartLegendContent } from "@/src/components/ui/chart"
import { Loader2 } from "lucide-react"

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
          className="mx-auto aspect-square min-h-62.5 w-full max-w-62.5"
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
    </Card>
  )
}

export function ZonePieChartSkeleton({ type }: { type: string }) {
  return (
    <Card className="flex flex-col rounded-xl min-h-75 w-62.5">
      <CardHeader className="items-center pb-0">
        <CardTitle>{type} Zone Distrubution</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </CardContent>
    </Card>
  )
}

export function ZonePieChartMessage({
  type,
  message,
  error = false,
}: {
  type: string
  message: string
  error?: boolean
}) {
  return (
    <Card className="flex flex-col rounded-xl min-h-75 w-62.5">
      <CardHeader className="items-center pb-0">
        <CardTitle>{type} Zone Distrubution</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0 flex items-center justify-center">
        <p className={`text-sm ${error ? "text-red-500" : "text-slate-400"}`}>
          {message}
        </p>
      </CardContent>
    </Card>
  )
}
