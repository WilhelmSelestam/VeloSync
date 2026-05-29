import { useQuery } from "@tanstack/react-query"
import { useUser } from "@/src/features/auth/hooks/use-user"
import { z } from "zod"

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

export function useGetRecommendedRoutes(workoutId: string) {
  const userContext = useUser()
  const userInfo = userContext?.userInfo

  return useQuery({
    queryKey: ["route-recommendations", workoutId],
    queryFn: async () => {
      const res = await fetch(
        `http://localhost:8000/api/workouts/${workoutId}/recommend-routes?user_id=${userInfo?.id}`,
      )
      if (!res.ok) throw new Error("Failed to fetch recommendations")
      const data = await res.json()
      return RouteRecommendationsResponseSchema.parse(data)
    },
    enabled: !!workoutId && !!userInfo?.id,
  })
}
