"use client"

import React, { useMemo } from "react"
import {
  XYChart,
  AreaSeries,
  Axis,
  Tooltip,
  Grid,
  buildChartTheme,
} from "@visx/xychart"

export type DataPoint = {
  time: number
  value: number
}

export type DataStreamChartProps = {
  title: string
  width: number
  height: number
  data: DataPoint[] | undefined
  isLoading: boolean
  xDomain?: [number, number]
}

export const background = "#3b6978"
export const background2 = "#204051"
export const accentColor = "#edffea"
export const accentColorDark = "#75daad"

const customTheme = buildChartTheme({
  backgroundColor: background2,
  colors: [accentColor],
  gridColor: background,
  gridColorDark: background,
  svgLabelSmall: { fill: accentColorDark },
  svgLabelBig: { fill: "white" },
  tickLength: 4,
})

const accessors = {
  xAccessor: (d: DataPoint) => d.time,
  yAccessor: (d: DataPoint) => d.value,
}

export default function DataStreamChart({
  title,
  width,
  height,
  data,
  isLoading,
  xDomain,
}: DataStreamChartProps) {
  const defaultXDomain = useMemo(() => {
    if (!data || data.length === 0) return [0, 1] as [number, number]
    return [data[0].time, data[data.length - 1].time] as [number, number]
  }, [data])

  if (isLoading || width < 10) {
    return (
      <div
        style={{ width, height }}
        className="bg-slate-800 animate-pulse rounded-xl flex items-center justify-center border border-slate-700"
      >
        <p className="text-slate-400 font-medium">Loading {title}...</p>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return <div style={{ width, height }}>No data for {title}</div>
  }

  return (
    <div style={{ position: "relative", width, height }}>
      <XYChart
        theme={customTheme}
        height={height}
        width={width}
        xScale={{ type: "linear", domain: xDomain || defaultXDomain }}
        yScale={{ type: "linear", zero: false }}
      >
        <Grid rows columns={false} numTicks={5} />

        <AreaSeries
          dataKey={title}
          data={data}
          {...accessors}
          fillOpacity={0.2}
        />

        <Axis orientation="bottom" numTicks={width / 80} />
        <Axis orientation="left" numTicks={5} label={title} />

        <Tooltip<DataPoint>
          showVerticalCrosshair
          showSeriesGlyphs
          renderTooltip={({ tooltipData, colorScale }) => {
            const datum = tooltipData?.nearestDatum?.datum
            if (!datum) return null
            return (
              <div className="text-sm font-medium">
                <div className="text-slate-400 mb-1">{datum.time}s</div>
                <div style={{ color: colorScale?.(title) }}>
                  {title}: {datum.value.toFixed(1)}
                </div>
              </div>
            )
          }}
        />
      </XYChart>
    </div>
  )
}
