"use client"

import { useQuery } from "@tanstack/react-query"
import { getActivityStreams } from "@/src/features/dashboard/actions"
import { ParentSize } from "@visx/responsive"
import BarChart from "@/src/app/components/BarChart"
import TimeSeriesChart from "./components/TimeSeriesChart"
import { useSearchParams } from "next/navigation"
import { ActivityStream } from "../types"

type ActivityProps = {}

export default function Activity({}: ActivityProps) {
  const searchParams = useSearchParams()
  const activityId = searchParams.get("activityId") || null

  const {
    data: streams,
    isLoading: isLoadingStreams,
    isError: isError,
  } = useQuery({
    queryKey: ["streams", activityId],
    queryFn: () => getActivityStreams(activityId!),
    enabled: !!activityId,
  })

  if (isError) {
    return (
      <main className="p-8">
        <p>Error loading streams.</p>
      </main>
    )
  }

  if (isLoadingStreams) return <div className="p-8">Loading streams...</div>

  if (!streams || streams.length === 0) {
    return <div className="p-8">No streams data available</div>
  }

  const rawTimeStream = streams.find((s) => s.type === "time")
  const rawPowerStream = streams.find((s) => s.type === "watts")
  const rawHeartRateStream = streams.find((s) => s.type === "heartrate")

  if (!rawTimeStream || !rawHeartRateStream) {
    return (
      <div className="p-8">
        Missing required stream data (time or heart rate)
      </div>
    )
  }

  const sanitizeData = (data: (number | null)[]) =>
    data.map((value) => (value === null ? 0 : value))

  const timeStream = {
    name: rawTimeStream.name ?? "Time",
    data: sanitizeData(rawTimeStream.data),
  }

  const heartRateStream = {
    name: rawHeartRateStream.name ?? "Heart Rate",
    data: sanitizeData(rawHeartRateStream.data),
  }

  const powerStream = rawPowerStream
    ? {
        ...rawPowerStream,
        name: rawPowerStream.name ?? "Watts",
        data: sanitizeData(rawPowerStream.data),
      }
    : undefined

  return (
    <main className="min-h-screen p-8 bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="mb-8 border-b pb-4">
          <h1 className="text-3xl font-extrabold text-slate-800">
            Activity Dashboard
          </h1>
        </header>
        <div className="w-full h-[300px] bg-slate-900 rounded-xl overflow-hidden">
          <ParentSize>
            {({ width, height }) => (
              <TimeSeriesChart
                width={width}
                height={height}
                timeStream={timeStream}
                valueStream={heartRateStream}
              />
            )}
          </ParentSize>
        </div>
      </div>
    </main>
  )
}
