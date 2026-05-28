import { useQuery } from "@tanstack/react-query"
import { useUser } from "@/src/features/auth/hooks/use-user"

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
      return res.json()
    },
    enabled: !!workoutId && !!userInfo?.id,
  })
}
