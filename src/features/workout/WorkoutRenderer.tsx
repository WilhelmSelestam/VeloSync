"use client"

import { Workout } from "@/src/features/types/workout"
import { CompletedCyclingView } from "./views/CompletedCyclingView"
import { PlannedCyclingView } from "./views/PlannedCyclingView"
import { CompletedRunningView } from "./views/CompletedRunningView"
import { CompletedStrengthView } from "./views/CompletedStrengthView"

export function WorkoutRenderer({ workout }: { workout: Workout }) {
  if (workout.status === "completed") {
    switch (workout.type) {
      case "Ride":
      case "cycling":
        return <CompletedCyclingView workout={workout} />
      case "Run":
      case "running":
        return <CompletedRunningView workout={workout} />
      case "WeightTraining":
      case "strength":
        return <CompletedStrengthView workout={workout} />
    }
  }

  if (workout.status === "planned") {
    switch (workout.type) {
      case "Ride":
      case "cycling":
        return <PlannedCyclingView workout={workout} />
      case "Run":
      case "running":
      case "WeightTraining":
      case "strength":
        return <div>Planned view not implemented yet for this type.</div>
    }
  }

  return <div>Unknown workout type</div>
}
