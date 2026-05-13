import { useQuery } from "@tanstack/react-query"
import { getActivityStreams } from "../dashboard/actions"

export function useGetActivityStreams(activityId: string | null) {
  const {
    data: streams,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["streams", activityId],
    queryFn: () => getActivityStreams(activityId!),
    enabled: !!activityId,
  })

  return { streams, isLoading, isError }
}
