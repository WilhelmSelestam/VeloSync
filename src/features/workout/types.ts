interface BaseWorkout {
  id: string
  date: Date
  title: string
  duration: number
}

interface CompletedCycling extends BaseWorkout {
  type: "Ride"
  status: "completed"
  averagePower: number
  normalizedPower: number
  tss: number
  averageHeartRate: number
  distance: number
  averageSpeed: number
  heartRateData: number[]
  powerData?: number[]
}

interface PlannedCycling extends BaseWorkout {
  type: "Ride"
  status: "planned"
  targetPowerZone: number
  intervals: { duration: number; target: number }[]
  description?: string
}

interface CompletedStrength extends BaseWorkout {
  type: "WeightTraining"
  status: "completed"
  averageHeartRate: number
  heartRateData: number[]
}

interface PlannedStrength extends BaseWorkout {
  type: "WeightTraining"
  status: "planned"
  description?: string
}

interface CompletedRunning extends BaseWorkout {
  type: "Run"
  status: "completed"
  averageHeartRate: number
  distance: number
  averageSpeed: number
  heartRateData: number[]
}

interface PlannedRunning extends BaseWorkout {
  type: "Run"
  status: "planned"
  description?: string
}

export type Workout =
  | CompletedCycling
  | PlannedCycling
  | CompletedStrength
  | PlannedStrength
  | CompletedRunning
  | PlannedRunning
