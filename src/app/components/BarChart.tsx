// components/BarChart.tsx
"use client"

import React, { useMemo } from "react"
import { Bar } from "@visx/shape"
import { Group } from "@visx/group"
import { scaleBand, scaleLinear } from "@visx/scale"

export interface LetterFrequency {
  letter: string
  frequency: number
}

const data: LetterFrequency[] = [
  { letter: "A", frequency: 0.08167 },
  { letter: "B", frequency: 0.01492 },
  { letter: "C", frequency: 0.02782 },
  { letter: "D", frequency: 0.04253 },
]

const getLetter = (d: LetterFrequency) => d.letter
const getLetterFrequency = (d: LetterFrequency) => d.frequency * 100

// 3. Component Props
export type BarChartProps = {
  width: number
  height: number
  margin?: { top: number; right: number; bottom: number; left: number }
}

const defaultMargin = { top: 20, right: 0, bottom: 0, left: 0 }

export default function BarChart({
  width,
  height,
  margin = defaultMargin,
}: BarChartProps) {
  if (width < 10) return null

  const xMax = width - margin.left - margin.right
  const yMax = height - margin.top - margin.bottom

  const xScale = useMemo(
    () =>
      scaleBand<string>({
        range: [0, xMax],
        round: true,
        domain: data.map(getLetter),
        padding: 0.4,
      }),
    [xMax],
  )

  const yScale = useMemo(
    () =>
      scaleLinear<number>({
        range: [yMax, 0],
        round: true,
        domain: [0, Math.max(...data.map(getLetterFrequency))],
      }),
    [yMax],
  )

  // 6. Render the SVG
  return (
    <svg width={width} height={height}>
      {/* Group allows us to apply the margins */}
      <Group left={margin.left} top={margin.top}>
        {data.map((d) => {
          const letter = getLetter(d)
          const barWidth = xScale.bandwidth()
          const barHeight = yMax - (yScale(getLetterFrequency(d)) ?? 0)
          const barX = xScale(letter)
          const barY = yMax - barHeight

          return (
            <Bar
              key={`bar-${letter}`}
              x={barX}
              y={barY}
              width={barWidth}
              height={barHeight}
              fill="rgba(23, 233, 217, .5)"
            />
          )
        })}
      </Group>
    </svg>
  )
}
