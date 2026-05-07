"use client"

import React, { useCallback, useMemo } from "react"
import { AreaClosed, Line, Bar } from "@visx/shape"
import { scaleLinear } from "@visx/scale"
import { curveMonotoneX } from "@visx/curve"
import { localPoint } from "@visx/event"
import { bisector } from "d3"
import { GridRows, GridColumns } from "@visx/grid"
import { LinearGradient } from "@visx/gradient"
import {
  withTooltip,
  Tooltip,
  TooltipWithBounds,
  defaultStyles,
} from "@visx/tooltip"
import { WithTooltipProvidedProps } from "@visx/tooltip/lib/enhancers/withTooltip"

export type ChartActivityStream = {
  name: string
  data: number[]
}

type TimeSeriesChartProps = {
  width: number
  height: number
  timeStream: ChartActivityStream
  valueStream: ChartActivityStream
  margin?: { top: number; right: number; bottom: number; left: number }
}

type DataPoint = {
  time: number
  value: number
}

const getTime = (d: DataPoint) => d.time
const getValue = (d: DataPoint) => d.value
const bisectDate = bisector<DataPoint, Date>((d) => new Date(d.time)).left

export const background = "#3b6978"
export const background2 = "#204051"
export const accentColor = "#edffea"
export const accentColorDark = "#75daad"

const tooltipStyles = {
  ...defaultStyles,
  background,
  border: "1px solid white",
  color: "white",
}

function TimeSeriesChartBase({
  width,
  height,
  timeStream,
  valueStream,
  showTooltip,
  hideTooltip,
  tooltipData,
  tooltipTop = 0,
  tooltipLeft = 0,
  margin = { top: 0, right: 0, bottom: 0, left: 0 },
}: TimeSeriesChartProps & WithTooltipProvidedProps<DataPoint>) {
  if (width < 10) return null

  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const chartData: DataPoint[] = useMemo(() => {
    return timeStream.data.map((t, index) => ({
      time: t ?? 0,
      value: valueStream.data[index],
    }))
  }, [timeStream, valueStream])

  const xScale = useMemo(() => {
    const validTimes = chartData.map(getTime).filter((t) => t !== null)
    return scaleLinear<number>({
      range: [margin.left, innerWidth + margin.left],
      domain: [Math.min(...validTimes), Math.max(...validTimes)],
    })
  }, [innerWidth, margin.left, chartData])

  const yScale = useMemo(() => {
    const validValues = chartData
      .map(getValue)
      .filter((v): v is number => v !== null)

    return scaleLinear<number>({
      range: [innerHeight + margin.top, margin.top],
      domain: [
        Math.min(...validValues) * 0.9,
        Math.max(...validValues) + innerHeight / 3,
      ],
      nice: true,
    })
  }, [innerHeight, margin.top, chartData])

  const handleTooltip = useCallback(
    (
      event:
        | React.TouchEvent<SVGRectElement>
        | React.MouseEvent<SVGRectElement>,
    ) => {
      const { x } = localPoint(event) || { x: 0 }
      const x0 = xScale.invert(x)
      const index = bisectDate(chartData, new Date(x0), 1)
      const d0 = chartData[index - 1]
      const d1 = chartData[index]
      let d = d0
      if (d1 && getTime(d1)) {
        d =
          x0.valueOf() - getTime(d0).valueOf() >
          getTime(d1).valueOf() - x0.valueOf()
            ? d1
            : d0
      }
      showTooltip({
        tooltipData: d,
        tooltipLeft: x,
        tooltipTop: yScale(getValue(d)),
      })
    },
    [showTooltip, yScale, xScale, chartData],
  )

  return (
    <div style={{ position: "relative" }}>
      <svg width={width} height={height}>
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="url(#area-background-gradient)"
          rx={14}
        />
        <LinearGradient
          id="area-background-gradient"
          from={background}
          to={background2}
        />
        <LinearGradient
          id="area-gradient"
          from={accentColor}
          to={accentColor}
          toOpacity={0.1}
        />
        <GridRows
          left={margin.left}
          scale={yScale}
          width={innerWidth}
          strokeDasharray="1,3"
          stroke={accentColor}
          strokeOpacity={0}
          pointerEvents="none"
        />
        <GridColumns
          top={margin.top}
          scale={xScale}
          height={innerHeight}
          strokeDasharray="1,3"
          stroke={accentColor}
          strokeOpacity={0.2}
          pointerEvents="none"
        />

        <AreaClosed<DataPoint>
          data={chartData}
          x={(d) => xScale(getTime(d)) ?? 0}
          y={(d) => yScale(getValue(d)) ?? 0}
          yScale={yScale}
          defined={(d) => getValue(d) !== null && getValue(d) !== undefined}
          strokeWidth={1}
          stroke="url(#area-gradient)"
          fill="url(#area-gradient)"
          curve={curveMonotoneX}
        />

        {/* Interaction layer */}
        <Bar
          x={margin.left}
          y={margin.top}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          rx={14}
          onTouchStart={handleTooltip}
          onTouchMove={handleTooltip}
          onMouseMove={handleTooltip}
          onMouseLeave={() => hideTooltip()}
        />

        {/* Tooltip indicators on graph */}
        {tooltipData && (
          <g>
            <Line
              from={{ x: tooltipLeft, y: margin.top }}
              to={{ x: tooltipLeft, y: innerHeight + margin.top }}
              stroke={accentColorDark}
              strokeWidth={2}
              pointerEvents="none"
              strokeDasharray="5,2"
            />
            <circle
              cx={tooltipLeft}
              cy={tooltipTop + 1}
              r={4}
              fill="black"
              fillOpacity={0.1}
              stroke="black"
              strokeOpacity={0.1}
              strokeWidth={2}
              pointerEvents="none"
            />
            <circle
              cx={tooltipLeft}
              cy={tooltipTop}
              r={4}
              fill={accentColorDark}
              stroke="white"
              strokeWidth={2}
              pointerEvents="none"
            />
          </g>
        )}
      </svg>

      {/* HTML Tooltip Overlays */}
      {tooltipData && (
        <div>
          <TooltipWithBounds
            key={Math.random()}
            top={tooltipTop - 12}
            left={tooltipLeft + 12}
            style={tooltipStyles}
          >
            {`Value: ${getValue(tooltipData)}`}
          </TooltipWithBounds>
          <Tooltip
            top={innerHeight + margin.top - 14}
            left={tooltipLeft}
            style={{
              ...defaultStyles,
              minWidth: 72,
              textAlign: "center",
              transform: "translateX(-50%)",
            }}
          >
            {`Time: ${getTime(tooltipData)}s`}
          </Tooltip>
        </div>
      )}
    </div>
  )
}

// idk?
export default withTooltip<TimeSeriesChartProps, DataPoint>(TimeSeriesChartBase)
