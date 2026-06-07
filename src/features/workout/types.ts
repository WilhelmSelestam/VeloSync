import z from "zod"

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

interface GroupRide extends BaseWorkout {
  type: "GroupRide"
  status: "planned"
  eventId: string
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
  | GroupRide
  | CompletedStrength
  | PlannedStrength
  | CompletedRunning
  | PlannedRunning

export const RouteRecommendationSchema = z.object({
  activity_id: z.string(),
  name: z.string(),
  distance: z.number(),
  duration: z.number(),
  match_score: z.number(),
})

export const RouteRecommendationsResponseSchema = z.array(
  RouteRecommendationSchema,
)
export type RouteRecommendation = z.infer<typeof RouteRecommendationSchema>
