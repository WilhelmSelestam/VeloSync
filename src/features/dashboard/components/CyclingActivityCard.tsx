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

type CompletedCycling = Extract<Workout, { status: "completed"; type: "Ride" }>

type CyclingActivityCardProps = {
  workout: CompletedCycling
}

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export function CyclingActivityCard({ workout }: CyclingActivityCardProps) {
  const router = useRouter()

  const distanceKm = (workout.distance / 1000).toFixed(0)
  const speedKmh = (workout.averageSpeed * 3.6).toFixed(1)

  const cardInner = (
    <div className="flex flex-col grow">
      <CardHeader>
        <CardTitle className="text-lg line-clamp-1" title={workout.title}>
          {workout.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="grow">
        <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm pt-2 pb-2">
          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Distance
            </span>
            <span className="font-medium text-slate-800">{distanceKm} km</span>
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
              Avg Power
            </span>
            <span className="font-medium text-slate-800 px-2 py-0.5 bg-orange-100 rounded-md w-fit">
              {Math.round(workout.averagePower)} W
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Norm Power
            </span>
            <span className="font-medium text-slate-800 px-2 py-0.5 bg-orange-100 rounded-md w-fit">
              {Math.round(workout.normalizedPower)} W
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
              Avg Speed
            </span>
            <span className="font-medium text-slate-800">{speedKmh} km/h</span>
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
  )

  return (
    <Card className="w-full rounded-md max-w-400px flex flex-col hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300">
      {cardInner}
    </Card>
  )
}
