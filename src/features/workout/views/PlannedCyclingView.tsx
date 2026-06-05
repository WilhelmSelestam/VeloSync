"use client"

import { useState } from "react"
import { Workout } from "@/src/features/workout"
import {
  RouteRecommendation,
  useGetRecommendedRoutes,
} from "../hooks/useGetRecommendedRoutes"
import { useQuery } from "@tanstack/react-query"
import { getActivityMapData } from "../actions"
import WorkoutMap from "@/src/features/workout/components/WorkoutMapClient"
import { ChevronDown, ChevronUp } from "lucide-react"
import { formatDuration } from "../../dashboard/functions"
import Link from "next/link"

type PlannedCycling = Extract<Workout, { status: "planned"; type: "Ride" }>

function RouteRecommendationItem({ route }: { route: RouteRecommendation }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const {
    data: mapData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["route-map-data", route.activity_id],
    queryFn: () => getActivityMapData(route.activity_id),
    enabled: isExpanded,
  })

  const distanceKm = (route.distance / 1000).toFixed(1)
  const durationMin = formatDuration(route.duration)
  // const matchScore = Math.round(route.match_score)

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <div className="flex flex-col items-start text-left">
          <span className="font-semibold text-lg">{route.name}</span>
          <div className="text-sm text-slate-500 flex gap-4 mt-1">
            <span>Distance: {distanceKm} km</span>
            <span>Duration: {durationMin}</span>
            <span className="text-emerald-600 font-medium">
              Match: {route.match_score}%
            </span>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="text-slate-400" />
        ) : (
          <ChevronDown className="text-slate-400" />
        )}
      </button>

      {isExpanded && (
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          {isLoading && (
            <p className="text-slate-500 text-sm">Loading map data...</p>
          )}
          {isError && (
            <p className="text-red-500 text-sm">Error loading map data.</p>
          )}
          {mapData && (
            <div className="h-96 w-full rounded-md overflow-hidden border border-slate-200">
              <WorkoutMap
                latlngStream={
                  (mapData?.latlngs ?? []).filter(
                    (point) => point !== null,
                  ) as [number, number][]
                }
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function PlannedCyclingView({ workout }: { workout: PlannedCycling }) {
  const {
    data: recommendedRoutes,
    isLoading: isLoadingRouteRecomendation,
    isError: isRouteRecomendationError,
  } = useGetRecommendedRoutes(workout.id)

  if (isLoadingRouteRecomendation) {
    return (
      <main className="p-8">
        <p className="text-slate-500">Loading route recommendations...</p>
      </main>
    )
  }

  if (isRouteRecomendationError || !recommendedRoutes) {
    return (
      <main className="p-8">
        <p className="text-red-500">Error loading route recommendations.</p>
      </main>
    )
  }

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

      <div className="flex flex-col gap-4">
        <h3 className="text-xl font-bold">Recommended Routes</h3>
        {recommendedRoutes.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 bg-white border border-slate-200 rounded-lg text-center">
            <h4 className="text-lg font-semibold text-slate-800 mb-2">
              No matching routes found
            </h4>
            <p className="text-slate-500 mb-4 max-w-sm">
              We could not find any saved routes that match the planned duration
              and intensity. Sync more routes from Strava to get better
              recommendations.
            </p>
            <Link
              href="/profile"
              className="text-sm font-medium px-4 py-2 bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 transition-colors"
            >
              Sync Routes
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {recommendedRoutes.map((route) => (
              <RouteRecommendationItem key={route.activity_id} route={route} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
