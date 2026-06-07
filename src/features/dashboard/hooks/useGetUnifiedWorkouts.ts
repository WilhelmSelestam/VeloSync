"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getUnifiedDashboardWorkouts } from "../actions"
import { useEffect } from "react"
import { createClient } from "@/src/lib/supabase/client"
import { useUser } from "@/src/features/auth/hooks/useUser"

export function useGetUnifiedWorkouts() {
  const queryClient = useQueryClient()
  const { user } = useUser()

  useEffect(() => {
    if (!user) return
    const supabase = createClient()
    const channel = supabase
      .channel("unified-workouts-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "activities",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["unified-workouts"] })
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "planned_workouts",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["unified-workouts"] })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [queryClient, user])

  return useQuery({
    queryKey: ["unified-workouts"],
    queryFn: async () => {
      return await getUnifiedDashboardWorkouts()
    },
  })
}
