import { useQuery } from "@tanstack/react-query"
import { getHeartRateStreamForActivity } from "../actions"

export function useGetHeartRateStream(activityId: string | null) {
  const {
    data: stream,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["heartratestream", activityId],
    queryFn: () => getHeartRateStreamForActivity(activityId!),
    enabled: !!activityId,
  })

  return { stream, isLoading, isError }
}
