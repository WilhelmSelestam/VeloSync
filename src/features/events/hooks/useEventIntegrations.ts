import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { joinEvent, getEventAttendees, leaveEvent } from "../actions"

export function useJoinEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (eventId: string) => {
      return await joinEvent(eventId)
    },
    onSuccess: (_, eventId) => {
      // Refresh the specific event's attendees and the global events list
      queryClient.invalidateQueries({ queryKey: ["event-attendees", eventId] })
      queryClient.invalidateQueries({ queryKey: ["events"] })
    },
  })
}

export function useLeaveEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (eventId: string) => {
      return await leaveEvent(eventId)
    },
    onSuccess: (_, eventId) => {
      queryClient.invalidateQueries({ queryKey: ["event-attendees", eventId] })
      queryClient.invalidateQueries({ queryKey: ["events"] })
    },
  })
}

export function useGetEventAttendees(eventId: string) {
  return useQuery({
    queryKey: ["event-attendees", eventId],
    queryFn: async () => {
      return await getEventAttendees(eventId)
    },
    enabled: !!eventId,
  })
}
