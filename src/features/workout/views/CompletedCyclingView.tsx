"use client"

import { Workout } from "@/src/features/types/workout"
import { HRPieChart } from "@/src/features/workout/components/HRPieChart"
import { PowerPieChart } from "@/src/features/workout/components/PowerPieChart"
import { EventEmitterProvider } from "@visx/xychart"
import DataStreamChart from "@/src/features/workout/components/DataStreamChart"
import { useGetActivityStreams } from "@/src/features/hooks/useGetActivityStreams"
import { downsampleStreams } from "@/src/features/workout/functions"
import { useMemo, useState } from "react"
import { ParentSize } from "@visx/responsive"
import { formatDuration } from "../../dashboard/functions"

type CompletedCycling = Extract<
  Workout,
  { status: "completed"; type: "Ride" | "cycling" }
>

export function CompletedCyclingView({
  workout,
}: {
  workout: CompletedCycling
}) {
  const [smoothingSeconds, setSmoothingSeconds] = useState<number>(5)

  const [zoomDomain, setZoomDomain] = useState<[number, number] | undefined>(
    undefined,
  )

  const { streams, isLoading, isError } = useGetActivityStreams(workout.id)

  const chartData = useMemo(() => {
    if (!streams) return { hrData: undefined, powerData: undefined }

    const rawTime = streams.find((s) => s.type === "time")?.data || []
    const rawHR = streams.find((s) => s.type === "heartrate")?.data || []
    const rawPower = streams.find((s) => s.type === "watts")?.data || []

    const hrData = downsampleStreams(rawTime, rawHR, smoothingSeconds)
    const powerData = downsampleStreams(rawTime, rawPower, smoothingSeconds)

    return { hrData, powerData }
  }, [streams, smoothingSeconds])

  console.log("hello from completed cycling view")

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div className="bg-slate-50 p-4 rounded-lg">
          <div className="text-slate-500 text-sm font-semibold mb-1">Time</div>
          <div className="text-xl font-bold">
            {formatDuration(workout.duration)}
          </div>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg">
          <div className="text-slate-500 text-sm font-semibold mb-1">
            Distance
          </div>
          <div className="text-xl font-bold">
            {(workout.distance / 1000).toFixed(2)} km
          </div>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg">
          <div className="text-slate-500 text-sm font-semibold mb-1">
            Avg Power
          </div>
          <div className="text-xl font-bold">{workout.averagePower} W</div>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg">
          <div className="text-slate-500 text-sm font-semibold mb-1">
            Avg HR
          </div>
          <div className="text-xl font-bold">
            {workout.averageHeartRate} bpm
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 mx-auto justify-center items-center">
        <HRPieChart activityId={workout.id} />
        <PowerPieChart activityId={workout.id} />
      </div>

      <div className="flex gap-4 items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-slate-600">
            Smoothing:
          </label>
          <select
            value={smoothingSeconds}
            onChange={(e) => setSmoothingSeconds(Number(e.target.value))}
            className="text-sm px-2 py-1 border rounded bg-white"
          >
            <option value={1}>Raw Data (1s)</option>
            <option value={5}>5s Average</option>
            <option value={10}>10s Average</option>
            <option value={30}>30s Average</option>
            <option value={60}>1m Average</option>
          </select>
        </div>

        {/* <div className="space-x-2 border-l pl-4">
              <button onClick={() => setZoomDomain(undefined)} className="...">
                Reset Zoom
              </button>
            </div> */}
      </div>

      <EventEmitterProvider>
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center text-white">
            Loading data...
          </div>
        ) : isError ? (
          <div className="w-full h-full flex items-center justify-center text-white">
            Error loading data.
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="w-full h-72 bg-[#204051] rounded-xl overflow-hidden shadow-lg p-2">
              <ParentSize>
                {({ width, height }) => (
                  <DataStreamChart
                    title="Heart Rate"
                    width={width}
                    height={height}
                    data={chartData.hrData}
                    isLoading={isLoading}
                    xDomain={zoomDomain}
                  />
                )}
              </ParentSize>
            </div>

            <div className="w-full h-72 bg-[#204051] rounded-xl overflow-hidden shadow-lg p-2">
              <ParentSize>
                {({ width, height }) => (
                  <DataStreamChart
                    title="Power (Watts)"
                    width={width}
                    height={height}
                    data={chartData.powerData}
                    isLoading={isLoading}
                    xDomain={zoomDomain}
                  />
                )}
              </ParentSize>
            </div>
          </div>
        )}
      </EventEmitterProvider>
    </div>
  )
}
