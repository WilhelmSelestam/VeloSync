"use client"

import { Workout } from "@/src/features/types/workout"
import { useGetRecommendedRoutes } from "@/src/features/hooks/useGetRecommendedRoutes"

type PlannedCycling = Extract<
  Workout,
  { status: "planned"; type: "Ride" | "cycling" }
>

export function PlannedCyclingView({ workout }: { workout: PlannedCycling }) {
  const {
    data: recommendedRoutes,
    isLoading: isLoadingRouteRecomendation,
    isError: isRouteRecomendationError,
  } = useGetRecommendedRoutes(workout.id)

  if (isLoadingRouteRecomendation) {
    return (
      <main className="p-8">
        <p>Loading route recomendations ....</p>
      </main>
    )
  }

  if (isRouteRecomendationError) {
    return (
      <main className="p-8">
        <p>Error loading route recommendations.</p>
      </main>
    )
  }

  console.log(recommendedRoutes)
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-slate-50 p-6 rounded-lg">
        <h3 className="text-xl font-bold mb-4">Planned Cycling Workout</h3>
        {workout.description ? (
          <div className="whitespace-pre-wrap text-slate-700">
            {workout.description}
          </div>
        ) : (
          <p className="text-slate-500">No workout description provided.</p>
        )}
      </div>
    </div>
  )
}
