import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { joinEvent, getEventAttendees, leaveEvent } from "../actions"
import { useEffect } from "react"
import { createClient } from "@/src/lib/supabase/client"

export function useJoinEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (eventId: string) => {
      return await joinEvent(eventId)
    },
    onSuccess: (_, eventId) => {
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
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!eventId) return

    const supabase = createClient()
    const channel = supabase
      .channel(`event-attendees-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "event_attendees",
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          queryClient.invalidateQueries({
            queryKey: ["event-attendees", eventId],
          })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [eventId, queryClient])

  return useQuery({
    queryKey: ["event-attendees", eventId],
    queryFn: async () => {
      return await getEventAttendees(eventId)
    },
    enabled: !!eventId,
  })
}
