"use client"

import { Workout } from "./types"
import { CompletedCyclingView } from "./views/CompletedCyclingView"
import { PlannedCyclingView } from "./views/PlannedCyclingView"
import { CompletedRunningView } from "./views/CompletedRunningView"
import { CompletedStrengthView } from "./views/CompletedStrengthView"

export function WorkoutRenderer({ workout }: { workout: Workout }) {
  if (workout.status === "completed") {
    switch (workout.type) {
      case "Ride":
        return <CompletedCyclingView workout={workout} />
      case "Run":
        return <CompletedRunningView workout={workout} />
      case "WeightTraining":
        return <CompletedStrengthView workout={workout} />
    }
  }

  if (workout.status === "planned") {
    switch (workout.type) {
      case "Ride":
        return <PlannedCyclingView workout={workout} />
      case "Run":
      case "WeightTraining":
        return <div>Planned view not implemented yet for this type.</div>
    }
  }

  return <div>Unknown workout type</div>
}
