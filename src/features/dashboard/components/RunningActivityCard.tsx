"use client"

import { Button } from "@/src/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Workout } from "@/src/features/workout"
import { useRouter } from "next/navigation"

type CompletedRunning = Extract<
  Workout,
  { status: "completed"; type: "Run" | "running" }
>

type RunningActivityCardProps = {
  workout: CompletedRunning
}

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`
  }
  return `${minutes}m ${seconds}s`
}

const formatPace = (speedMs: number) => {
  if (!speedMs || speedMs === 0) return "0:00"
  const paceSecondsPerKm = 1000 / speedMs
  const paceMinutes = Math.floor(paceSecondsPerKm / 60)
  const paceSeconds = Math.round(paceSecondsPerKm % 60)
  return `${paceMinutes}:${paceSeconds.toString().padStart(2, "0")}`
}

export function RunningActivityCard({ workout }: RunningActivityCardProps) {
  const router = useRouter()

  const distanceKm = (workout.distance / 1000).toFixed(2)
  const formattedPace = formatPace(workout.averageSpeed)

  return (
    <Card className="w-full rounded-md max-w-sm flex flex-col hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300">
      <div className="flex flex-col grow">
        <CardHeader>
          <CardTitle className="text-lg line-clamp-1" title={workout.title}>
            {workout.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="grow">
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm pb-2 pt-2">
            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Distance
              </span>
              <span className="font-medium text-slate-800">
                {distanceKm} km
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Time
              </span>
              <span className="font-medium text-slate-800">
                {formatDuration(workout.duration)}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Avg HR
              </span>
              <span className="font-medium text-slate-800 px-2 py-0.5 bg-red-100 rounded-md w-fit">
                {Math.round(workout.averageHeartRate)} bpm
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                Avg Pace
              </span>
              <span className="font-medium text-slate-800">
                {formattedPace} /km
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              router.push(`/workout/${workout.id}`)
            }}
          >
            View Details
          </Button>
        </CardFooter>
      </div>
    </Card>
  )
}

