import { useQuery } from "@tanstack/react-query"
import { getUnifiedDashboardWorkouts } from "../dashboard/repository"

export function useGetUnifiedWorkouts() {
  return useQuery({
    queryKey: ["unified-workouts"],
    queryFn: async () => {
      return await getUnifiedDashboardWorkouts()
    },
  })
}
