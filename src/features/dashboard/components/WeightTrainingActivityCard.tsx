"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Workout } from "@/src/features/types/workout"
import { useRouter } from "next/navigation"

type CompletedStrength = Extract<
  Workout,
  { status: "completed"; type: "WeightTraining" | "strength" }
>

type StrengthActivityCardProps = {
  workout: CompletedStrength
}

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export function WeightTrainingActivityCard({
  workout,
}: StrengthActivityCardProps) {
  const router = useRouter()
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card
      className={
        "w-full rounded-md max-w-sm flex flex-col hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300 cursor-pointer"
      }
      onClick={(e) => {
        router.push(`/workout/${workout.id}`)
      }}
    >
      <div className="flex flex-col grow">
        <CardHeader>
          <CardTitle className="text-lg line-clamp-1" title={workout.title}>
            {workout.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="grow">
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm pt-2">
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
          </div>
        </CardContent>
      </div>
    </Card>
  )
}
