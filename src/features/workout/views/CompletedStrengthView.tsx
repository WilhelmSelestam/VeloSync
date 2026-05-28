"use client"

import { Workout } from "@/src/features/types/workout"
import { formatDuration } from "../../dashboard/functions"

type CompletedStrength = Extract<
  Workout,
  { status: "completed"; type: "WeightTraining" | "strength" }
>

export function CompletedStrengthView({
  workout,
}: {
  workout: CompletedStrength
}) {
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
            Avg HR
          </div>
          <div className="text-xl font-bold">
            {workout.averageHeartRate} bpm
          </div>
        </div>
      </div>
    </div>
  )
}
