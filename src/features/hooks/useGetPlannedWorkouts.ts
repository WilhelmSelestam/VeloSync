import { useQuery } from "@tanstack/react-query"
import { getPlannedWorkouts } from "../dashboard/actions"

export function useGetPlannedWorkouts() {
  const {
    data: plannedWorkouts,
    isLoading: isLoadingPlannedWorkouts,
    isError: isPlannedWorkoutsError,
  } = useQuery({
    queryKey: ["planned_workouts"],
    queryFn: getPlannedWorkouts,
  })

  return {
    plannedWorkouts,
    isLoadingPlannedWorkouts,
    isPlannedWorkoutsError,
  }
}
