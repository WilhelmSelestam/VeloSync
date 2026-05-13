import { useQuery } from "@tanstack/react-query"
import {
  getActivityStreams,
  getPowerStreamForActivity,
} from "../dashboard/actions"

export function useGetPowerStream(activityId: string | null) {
  const {
    data: stream,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["powerstream", activityId],
    queryFn: () => getPowerStreamForActivity(activityId!),
    enabled: !!activityId,
  })

  return { stream, isLoading, isError }
}
