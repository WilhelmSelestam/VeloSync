"use client"

import { useEffect, useRef } from "react"
import * as d3 from "d3"
import { RRDataPoint } from "../utils/calculateBreathing"

interface ChartProps {
  data: RRDataPoint[]
  peaks: RRDataPoint[]
}

export default function RRChart({ data, peaks }: ChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    if (!data.length || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove() // Clear previous charts

    const width = 800
    const height = 400
    const margin = { top: 20, right: 30, bottom: 40, left: 50 }

    // Scales
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.timeMs) as [number, number])
      .range([margin.left, width - margin.right])

    const yScale = d3
      .scaleLinear()
      .domain([
        d3.min(data, (d) => d.rr)! - 50,
        d3.max(data, (d) => d.rr)! + 50,
      ])
      .range([height - margin.bottom, margin.top])

    // Line Generator
    const line = d3
      .line<RRDataPoint>()
      .x((d) => xScale(d.timeMs))
      .y((d) => yScale(d.rr))
      .curve(d3.curveMonotoneX) // Smoothes out the D3 path visually

    // Append Axes
    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(
        d3
          .axisBottom(xScale)
          .tickFormat((d) => `${(Number(d) / 1000).toFixed(0)}s`),
      )

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(yScale))

    // Draw the R-R Interval Line
    svg
      .append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "steelblue")
      .attr("stroke-width", 2)
      .attr("d", line)

    // Draw the Peaks (Detected Breaths)
    svg
      .selectAll("circle")
      .data(peaks)
      .enter()
      .append("circle")
      .attr("cx", (d) => xScale(d.timeMs))
      .attr("cy", (d) => yScale(d.rr))
      .attr("r", 5)
      .attr("fill", "red")
  }, [data, peaks])

  return (
    <div className="overflow-x-auto bg-white p-4 rounded-lg shadow-md">
      <svg ref={svgRef} width={800} height={400} />
    </div>
  )
}
