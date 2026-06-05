import { useQuery } from "@tanstack/react-query"
import { getEvent } from "../actions"

export function useGetEvent(eventId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["event", eventId],
    queryFn: async () => {
      return await getEvent(eventId)
    },
    enabled: options?.enabled !== false && !!eventId,
  })
}
