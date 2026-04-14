import { getRecentActivities, getActivityStreams } from "../utils/intervalsApi"
import CombinedChart from "../components/CombinedChart"
import dynamic from "next/dynamic"
import WorkoutMap from "../components/WorkoutMapClient"

export default async function Dashboard() {
  const activities = await getRecentActivities()
  const latestRide = activities.find(
    (a: any) => a.type === "Ride" || a.type === "VirtualRide",
  )

  console.log(activities)

  if (!latestRide) {
    return (
      <main className="p-8">
        <p>No cycling activities found on your Intervals account.</p>
      </main>
    )
  }

  const streams = await getActivityStreams(latestRide.id)

  const timeArray = streams.find((s: any) => s.id === "time")?.data || []
  const powerArray = streams.find((s: any) => s.id === "watts")?.data || []
  const hrArray = streams.find((s: any) => s.id === "heartrate")?.data || []
  const latlngArray = streams.find((s: any) => s.id === "latlng")?.data || []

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
            {new Date(latestRide.start_date_local).toLocaleDateString()}
          </p>
        </header>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Average Power</p>
            <p className="text-2xl font-bold">
              {latestRide.icu_average_watts || "--"} W
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Average HR</p>
            <p className="text-2xl font-bold">
              {latestRide.average_heartrate || "--"} BPM
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Training Load</p>
            <p className="text-2xl font-bold">
              {latestRide.icu_training_load || "--"} TSS
            </p>
          </div>
        </div>

        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-2">GPS Track</h2>
          <WorkoutMap latlngStream={latlngArray} />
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
