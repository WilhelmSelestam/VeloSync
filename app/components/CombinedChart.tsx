"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import * as d3 from "d3"
import { DataPoint } from "../utils/processWorkoutData"

interface ChartProps {
  powerData: DataPoint[]
  breathingData: DataPoint[]
}

interface SelectionRange {
  start: number
  end: number
}

interface HoverState {
  time: number
  x: number
  tooltipX: number
  tooltipY: number
  powerValue: number | null
  powerY: number | null
  breathingValue: number | null
  breathingY: number | null
}

interface SeriesSummary {
  samples: number
  average: number
  minimum: number
  maximum: number
}

const width = 800
const height = 560
const margin = { top: 24, right: 28, bottom: 28, left: 60 }
const chartGap = 24
const chartPanelHeight = 180
const brushHeight = 56

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "--"

  const totalSeconds = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(totalSeconds / 60)
  const remainingSeconds = totalSeconds % 60

  if (minutes > 0) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  return `${remainingSeconds}s`
}

function summarizeSeries(points: DataPoint[]): SeriesSummary | null {
  if (!points.length) return null

  const values = points.map((point) => point.value)
  const total = values.reduce((sum, value) => sum + value, 0)

  return {
    samples: points.length,
    average: total / values.length,
    minimum: Math.min(...values),
    maximum: Math.max(...values),
  }
}

function formatNumber(value: number | null, digits = 1) {
  if (value === null || !Number.isFinite(value)) return "--"
  return value.toFixed(digits)
}

export default function CombinedChart({
  powerData,
  breathingData,
}: ChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [selection, setSelection] = useState<SelectionRange | null>(null)
  const [hover, setHover] = useState<HoverState | null>(null)

  const sortedPowerData = useMemo(
    () => [...powerData].sort((a, b) => a.time - b.time),
    [powerData],
  )
  const sortedBreathingData = useMemo(
    () => [...breathingData].sort((a, b) => a.time - b.time),
    [breathingData],
  )

  const timeDomain = useMemo(() => {
    const allTimes = [...sortedPowerData, ...sortedBreathingData].map(
      (point) => point.time,
    )

    if (!allTimes.length) return [0, 1] as [number, number]

    const [minTime, maxTime] = d3.extent(allTimes) as [number, number]
    if (minTime === maxTime) {
      return [Math.max(0, minTime - 1), maxTime + 1]
    }

    return [Math.max(0, minTime), maxTime]
  }, [sortedBreathingData, sortedPowerData])

  const selectionSummary = useMemo(() => {
    if (!selection) return null

    const start = Math.min(selection.start, selection.end)
    const end = Math.max(selection.start, selection.end)

    const selectedPower = sortedPowerData.filter(
      (point) => point.time >= start && point.time <= end,
    )
    const selectedBreathing = sortedBreathingData.filter(
      (point) => point.time >= start && point.time <= end,
    )

    return {
      start,
      end,
      duration: end - start,
      power: summarizeSeries(selectedPower),
      breathing: summarizeSeries(selectedBreathing),
    }
  }, [selection, sortedBreathingData, sortedPowerData])

  useEffect(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    if (!sortedPowerData.length || !sortedBreathingData.length) return

    const chartWidth = width - margin.left - margin.right
    const topChartTop = margin.top
    const topChartBottom = topChartTop + chartPanelHeight
    const bottomChartTop = topChartBottom + chartGap
    const bottomChartBottom = bottomChartTop + chartPanelHeight
    const brushTop = bottomChartBottom + 20
    const brushBottom = brushTop + brushHeight

    const xScale = d3
      .scaleLinear()
      .domain(timeDomain)
      .range([margin.left, width - margin.right])

    const breathingMax =
      d3.max(sortedBreathingData, (point) => point.value) ?? 40
    const powerMax = d3.max(sortedPowerData, (point) => point.value) ?? 300

    const yBreathing = d3
      .scaleLinear()
      .domain([0, breathingMax * 1.1])
      .nice()
      .range([topChartBottom, topChartTop])

    const yPower = d3
      .scaleLinear()
      .domain([0, powerMax * 1.1])
      .nice()
      .range([bottomChartBottom, bottomChartTop])

    const lineBreathing = d3
      .line<DataPoint>()
      .x((point) => xScale(point.time))
      .y((point) => yBreathing(point.value))
      .curve(d3.curveMonotoneX)

    const linePower = d3
      .line<DataPoint>()
      .x((point) => xScale(point.time))
      .y((point) => yPower(point.value))
      .curve(d3.curveStepAfter)

    const panelBackground = "#ffffff"
    const gridColor = "#e2e8f0"
    const labelColor = "#475569"

    svg
      .append("rect")
      .attr("x", margin.left)
      .attr("y", topChartTop)
      .attr("width", chartWidth)
      .attr("height", chartPanelHeight)
      .attr("rx", 12)
      .attr("fill", panelBackground)
      .attr("stroke", "#e5e7eb")

    svg
      .append("rect")
      .attr("x", margin.left)
      .attr("y", bottomChartTop)
      .attr("width", chartWidth)
      .attr("height", chartPanelHeight)
      .attr("rx", 12)
      .attr("fill", panelBackground)
      .attr("stroke", "#e5e7eb")

    svg
      .append("g")
      .attr("transform", `translate(0,${topChartBottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(8)
          .tickFormat((value) => `${Number(value)}s`),
      )
      .call((axis) => axis.selectAll("text").attr("fill", labelColor))
      .call((axis) => axis.selectAll("path,line").attr("stroke", gridColor))

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(yBreathing).ticks(5))
      .call((axis) => axis.selectAll("text").attr("fill", labelColor))
      .call((axis) => axis.selectAll("path,line").attr("stroke", gridColor))
      .append("text")
      .attr("fill", "#ef4444")
      .attr("font-weight", 700)
      .attr("x", 0)
      .attr("y", topChartTop - 6)
      .text("Secondary Signal (BPM)")

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(yPower).ticks(5))
      .call((axis) => axis.selectAll("text").attr("fill", labelColor))
      .call((axis) => axis.selectAll("path,line").attr("stroke", gridColor))
      .append("text")
      .attr("fill", "#3b82f6")
      .attr("font-weight", 700)
      .attr("x", 0)
      .attr("y", bottomChartTop - 6)
      .text("Power (Watts)")

    svg
      .append("path")
      .datum(sortedBreathingData)
      .attr("fill", "none")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2)
      .attr("d", lineBreathing)

    svg
      .append("path")
      .datum(sortedPowerData)
      .attr("fill", "none")
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2)
      .attr("d", linePower)

    svg
      .append("text")
      .attr("x", margin.left)
      .attr("y", topChartTop - 2)
      .attr("fill", "#0f172a")
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .text("Secondary signal overview")

    svg
      .append("text")
      .attr("x", margin.left)
      .attr("y", bottomChartTop - 2)
      .attr("fill", "#0f172a")
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .text("Power overview")

    if (selection) {
      const start = Math.min(selection.start, selection.end)
      const end = Math.max(selection.start, selection.end)
      const xStart = xScale(start)
      const xEnd = xScale(end)
      const selectionWidth = Math.max(0, xEnd - xStart)

      svg
        .append("rect")
        .attr("x", xStart)
        .attr("y", topChartTop)
        .attr("width", selectionWidth)
        .attr("height", bottomChartBottom - topChartTop)
        .attr("fill", "rgba(59, 130, 246, 0.12)")
        .attr("stroke", "rgba(59, 130, 246, 0.6)")

      svg
        .append("rect")
        .attr("x", xStart)
        .attr("y", brushTop)
        .attr("width", selectionWidth)
        .attr("height", brushHeight)
        .attr("fill", "rgba(59, 130, 246, 0.16)")
    }

    const brushScale = d3
      .scaleLinear()
      .domain([0, d3.max(sortedPowerData, (point) => point.value) ?? 300])
      .range([brushBottom, brushTop + 8])

    const brushLine = d3
      .line<DataPoint>()
      .x((point) => xScale(point.time))
      .y((point) => brushScale(point.value))
      .curve(d3.curveStepAfter)

    svg
      .append("rect")
      .attr("x", margin.left)
      .attr("y", brushTop)
      .attr("width", chartWidth)
      .attr("height", brushHeight)
      .attr("rx", 12)
      .attr("fill", "#f8fafc")
      .attr("stroke", "#e2e8f0")

    svg
      .append("path")
      .datum(sortedPowerData)
      .attr("fill", "none")
      .attr("stroke", "rgba(59, 130, 246, 0.45)")
      .attr("stroke-width", 1.5)
      .attr("d", brushLine)

    svg
      .append("g")
      .attr("transform", `translate(0,${brushBottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(8)
          .tickFormat((value) => `${Number(value)}s`),
      )
      .call((axis) => axis.selectAll("text").attr("fill", labelColor))
      .call((axis) => axis.selectAll("path,line").attr("stroke", gridColor))

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(brushScale).ticks(3))
      .call((axis) => axis.selectAll("text").attr("fill", labelColor))
      .call((axis) => axis.selectAll("path,line").attr("stroke", gridColor))

    svg
      .append("text")
      .attr("x", margin.left)
      .attr("y", brushTop - 6)
      .attr("fill", "#0f172a")
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .text("Brush to select a period")

    const overlay = svg
      .append("rect")
      .attr("x", margin.left)
      .attr("y", topChartTop)
      .attr("width", chartWidth)
      .attr("height", bottomChartBottom - topChartTop)
      .attr("fill", "transparent")
      .style("cursor", "crosshair")

    const interactionLine = svg
      .append("line")
      .attr("y1", topChartTop)
      .attr("y2", bottomChartBottom)
      .attr("stroke", "rgba(15, 23, 42, 0.35)")
      .attr("stroke-dasharray", "4 4")
      .attr("opacity", 0)

    const hoverPowerDot = svg
      .append("circle")
      .attr("r", 4)
      .attr("fill", "#3b82f6")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2)
      .attr("opacity", 0)

    const hoverBreathingDot = svg
      .append("circle")
      .attr("r", 4)
      .attr("fill", "#ef4444")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2)
      .attr("opacity", 0)

    const findNearestPoint = (points: DataPoint[], time: number) => {
      if (!points.length) return null

      const bisect = d3.bisector((point: DataPoint) => point.time).left
      const index = bisect(points, time)
      const previous = points[index - 1]
      const next = points[index]

      if (!previous) return next ?? null
      if (!next) return previous

      return time - previous.time <= next.time - time ? previous : next
    }

    const updateHover = (event: MouseEvent) => {
      const [pointerX] = d3.pointer(event, svg.node())
      const clampedX = Math.max(
        margin.left,
        Math.min(width - margin.right, pointerX),
      )
      const time = xScale.invert(clampedX)
      const nearestPower = findNearestPoint(sortedPowerData, time)
      const nearestBreathing = findNearestPoint(sortedBreathingData, time)

      interactionLine
        .attr("x1", clampedX)
        .attr("x2", clampedX)
        .attr("opacity", 1)

      if (nearestPower) {
        hoverPowerDot
          .attr("cx", xScale(nearestPower.time))
          .attr("cy", yPower(nearestPower.value))
          .attr("opacity", 1)
      } else {
        hoverPowerDot.attr("opacity", 0)
      }

      if (nearestBreathing) {
        hoverBreathingDot
          .attr("cx", xScale(nearestBreathing.time))
          .attr("cy", yBreathing(nearestBreathing.value))
          .attr("opacity", 1)
      } else {
        hoverBreathingDot.attr("opacity", 0)
      }

      const tooltipX = Math.min(clampedX + 16, width - 220)
      const tooltipY = Math.max(12, topChartTop + 8)

      setHover({
        time,
        x: clampedX,
        tooltipX,
        tooltipY,
        powerValue: nearestPower?.value ?? null,
        powerY: nearestPower ? yPower(nearestPower.value) : null,
        breathingValue: nearestBreathing?.value ?? null,
        breathingY: nearestBreathing
          ? yBreathing(nearestBreathing.value)
          : null,
      })
    }

    overlay
      .on("mouseenter", (event) => {
        updateHover(event as MouseEvent)
      })
      .on("mousemove", (event) => {
        updateHover(event as MouseEvent)
      })
      .on("mouseleave", () => {
        interactionLine.attr("opacity", 0)
        hoverPowerDot.attr("opacity", 0)
        hoverBreathingDot.attr("opacity", 0)
        setHover(null)
      })

    const brush = d3
      .brushX()
      .extent([
        [margin.left, brushTop],
        [width - margin.right, brushBottom],
      ])
      .on("brush end", (event: d3.D3BrushEvent<unknown>) => {
        if (!event.selection) {
          setSelection(null)
          return
        }

        const [startX, endX] = event.selection as [number, number]
        const start = xScale.invert(startX)
        const end = xScale.invert(endX)

        setSelection((current) => {
          if (
            current &&
            Math.abs(current.start - start) < 0.001 &&
            Math.abs(current.end - end) < 0.001
          ) {
            return current
          }

          return { start, end }
        })
      })

    const brushGroup = svg.append("g").attr("class", "brush")
    brushGroup.call(brush as any)

    if (selection) {
      brushGroup.call(brush.move as any, [
        xScale(selection.start),
        xScale(selection.end),
      ])
    }
  }, [selection, sortedBreathingData, sortedPowerData, timeDomain])

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-4 shadow-md">
        <div className="relative mx-auto" style={{ width, height }}>
          <svg ref={svgRef} width={width} height={height} className="block" />

          {hover && (
            <div
              className="pointer-events-none absolute rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-sm shadow-lg backdrop-blur"
              style={{
                left: `${hover.tooltipX}px`,
                top: `${hover.tooltipY}px`,
                minWidth: "180px",
              }}
            >
              <div className="font-semibold text-slate-900">
                {formatTime(hover.time)}
              </div>
              <div className="mt-1 text-slate-600">
                Power:{" "}
                <span className="font-medium text-slate-900">
                  {formatNumber(hover.powerValue)} W
                </span>
              </div>
              <div className="text-slate-600">
                Secondary:{" "}
                <span className="font-medium text-slate-900">
                  {formatNumber(hover.breathingValue)} BPM
                </span>
              </div>
            </div>
          )}

          {hover && (
            <svg
              className="pointer-events-none absolute left-0 top-0"
              width={width}
              height={height}
            >
              <line
                x1={hover.x}
                x2={hover.x}
                y1={margin.top}
                y2={margin.top + chartPanelHeight * 2 + chartGap}
                stroke="rgba(15, 23, 42, 0.35)"
                strokeDasharray="4 4"
              />
              {hover.powerY !== null && (
                <circle
                  cx={hover.x}
                  cy={hover.powerY}
                  r={5}
                  fill="#3b82f6"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              )}
              {hover.breathingY !== null && (
                <circle
                  cx={hover.x}
                  cy={hover.breathingY}
                  r={5}
                  fill="#ef4444"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              )}
            </svg>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        {selectionSummary ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Selected range details
                </h3>
                <p className="text-sm text-slate-500">
                  {formatTime(selectionSummary.start)} to{" "}
                  {formatTime(selectionSummary.end)} ·{" "}
                  {formatTime(selectionSummary.duration)} long
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelection(null)}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Clear selection
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-md bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">Power</p>
                {selectionSummary.power ? (
                  <div className="mt-2 grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <div className="text-slate-500">Avg</div>
                      <div className="font-semibold text-slate-900">
                        {formatNumber(selectionSummary.power.average)} W
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Min</div>
                      <div className="font-semibold text-slate-900">
                        {formatNumber(selectionSummary.power.minimum)} W
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Max</div>
                      <div className="font-semibold text-slate-900">
                        {formatNumber(selectionSummary.power.maximum)} W
                      </div>
                    </div>
                    <div className="col-span-3 text-slate-500">
                      Samples:{" "}
                      <span className="font-medium text-slate-900">
                        {selectionSummary.power.samples}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    No power samples in this range.
                  </p>
                )}
              </div>

              <div className="rounded-md bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">
                  Secondary signal
                </p>
                {selectionSummary.breathing ? (
                  <div className="mt-2 grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <div className="text-slate-500">Avg</div>
                      <div className="font-semibold text-slate-900">
                        {formatNumber(selectionSummary.breathing.average)} BPM
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Min</div>
                      <div className="font-semibold text-slate-900">
                        {formatNumber(selectionSummary.breathing.minimum)} BPM
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Max</div>
                      <div className="font-semibold text-slate-900">
                        {formatNumber(selectionSummary.breathing.maximum)} BPM
                      </div>
                    </div>
                    <div className="col-span-3 text-slate-500">
                      Samples:{" "}
                      <span className="font-medium text-slate-900">
                        {selectionSummary.breathing.samples}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    No secondary-signal samples in this range.
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Drag across the brush at the bottom to inspect a time range. Hover
            the chart to see instant values.
          </p>
        )}
      </div>
    </div>
  )
}
