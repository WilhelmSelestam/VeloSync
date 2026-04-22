"use client"

import { useQuery } from "@tanstack/react-query"
import {
  getRecentActivities,
  getActivityStreams,
} from "@/src/features/dashboard/actions"
import CombinedChart from "@/src/app/components/CombinedChart"
import WorkoutMap from "@/src/app/components/WorkoutMap"
import { IntervalsActivity } from "@/src/features/types"

export default function Dashboard() {
  const {
    data: activities,
    isLoading: isLoadingActivities,
    isError: isActivitiesError,
  } = useQuery({
    queryKey: ["activities"],
    queryFn: getRecentActivities,
  })

  if (isLoadingActivities)
    return <div className="p-8">Loading activities...</div>

  if (isActivitiesError)
    return <div className="p-8">Error Loading activities...</div>

  const latestRide = activities?.find(
    (a) => a.type === "Ride" || a.type === "VirtualRide",
  )

  const { data: streams, isLoading: isLoadingStreams } = useQuery({
    queryKey: ["streams", latestRide?.id],
    queryFn: () => getActivityStreams(latestRide!.id),
    enabled: !!latestRide?.id,
  })

  if (!latestRide) {
    return (
      <main className="p-8">
        <p>No cycling activities found on your Intervals account.</p>
      </main>
    )
  }

  console.log(activities)

  if (isLoadingStreams) return <div className="p-8">Loading streams...</div>

  const timeArray = streams?.find((s: any) => s.id === "time")?.data || []
  const powerArray = streams?.find((s: any) => s.id === "watts")?.data || []
  const hrArray = streams?.find((s: any) => s.id === "heartrate")?.data || []
  const latlngArray = streams?.find((s: any) => s.id === "latlng")?.data || []

  const powerData = timeArray
    .map((time: number, index: number) => ({
      time,
      value: powerArray[index] || 0,
    }))
    .filter((d: any) => d.value > 0)

  const hrData = timeArray
    .map((time: number, index: number) => ({
      time,
      value: hrArray[index] || 0,
    }))
    .filter((d: any) => d.value > 0)

  return (
    <main className="min-h-screen p-8 bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="mb-8 border-b pb-4">
          <h1 className="text-3xl font-extrabold text-slate-800">
            Latest Workout Dashboard
          </h1>
          <p className="text-slate-500">
            {latestRide.name} —{" "}
            {new Date(latestRide.start_date_local!).toLocaleDateString()}
          </p>
        </header>

        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-2">GPS Track</h2>
          {/* <WorkoutMap latlngStream={latlngArray} /> */}
        </section>

        {powerData.length > 0 && hrData.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              Power & Heart Rate
            </h2>
            <CombinedChart powerData={powerData} breathingData={hrData} />
          </section>
        )}
      </div>
    </main>
  )
}
