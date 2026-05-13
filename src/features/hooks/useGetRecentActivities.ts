import { useQuery } from "@tanstack/react-query"
import { getRecentActivities } from "../dashboard/actions"

export function useGetRecentActivities() {
  const {
    data: activities,
    isLoading: isLoadingActivities,
    isError: isActivitiesError,
  } = useQuery({
    queryKey: ["activities"],
    queryFn: getRecentActivities,
  })

  return { activities, isLoadingActivities, isActivitiesError }
}
