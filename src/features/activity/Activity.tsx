"use client"

import { useState, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { getActivityStreams } from "@/src/features/dashboard/actions"
import { ParentSize } from "@visx/responsive"
import { EventEmitterProvider } from "@visx/xychart"
import { useSearchParams } from "next/navigation"
import DataStreamChart, { DataPoint } from "./components/DataStreamChart"
import { downsampleStreams } from "./functions"
import { User } from "@/src/lib/db/schema/users"
import { type Activity } from "@/src/lib/db/schema/activities"

import { useGetActivityStreams } from "../hooks/useGetActivityStreams"
import { HRPieChart } from "./components/HRPieChart"
import { PowerPieChart } from "./components/PowerPieChart"

type ActivityProps = {
  userInfo: User
  activity: Activity
}

export default function Activity({ userInfo, activity }: ActivityProps) {
  const searchParams = useSearchParams()
  const activityId = searchParams.get("activityId") || null

  const [zoomDomain, setZoomDomain] = useState<[number, number] | undefined>(
    undefined,
  )

  const [smoothingSeconds, setSmoothingSeconds] = useState<number>(5)

  const { streams, isLoading, isError } = useGetActivityStreams(activityId)

  const chartData = useMemo(() => {
    if (!streams) return { hrData: undefined, powerData: undefined }

    const rawTime = streams.find((s) => s.type === "time")?.data || []
    const rawHR = streams.find((s) => s.type === "heartrate")?.data || []
    const rawPower = streams.find((s) => s.type === "watts")?.data || []

    const hrData = downsampleStreams(rawTime, rawHR, smoothingSeconds)
    const powerData = downsampleStreams(rawTime, rawPower, smoothingSeconds)

    console.log(streams)

    return { hrData, powerData }
  }, [streams, smoothingSeconds])

  if (isError) {
    return (
      <main className="p-8">
        <p>Error loading streams.</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="mb-8 border-b pb-4 flex justify-between items-end">
          <h1 className="text-3xl font-extrabold">{activity.name}</h1>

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
        </header>

        <div className="flex flex-row gap-6 mx-auto justify-center items-center">
          <HRPieChart activityId={activity.id} />
          <PowerPieChart activityId={activity.id} />
        </div>

        <EventEmitterProvider>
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
        </EventEmitterProvider>
      </div>
    </main>
  )
}
