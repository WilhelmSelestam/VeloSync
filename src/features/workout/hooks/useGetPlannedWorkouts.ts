import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getPlannedWorkouts } from "@/src/features/integrations/intervals/actions"
import { useEffect } from "react"
import { createClient } from "@/src/lib/supabase/client"
import { useUser } from "../../auth/hooks/useUser"

export function useGetPlannedWorkouts() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  const user = useUser()

  useEffect(() => {
    if (!user?.userInfo.id) return

    const channel = supabase
      .channel("planned_workouts_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "planned_workouts",
          filter: `user_id=eq.${user?.userInfo.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["planned_workouts"] })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [queryClient, supabase, user?.userInfo.id])

  const {
    data: plannedWorkouts,
    isLoading: isLoadingPlannedWorkouts,
    isError: isPlannedWorkoutsError,
  } = useQuery({
    queryKey: ["planned_workouts"],
    queryFn: getPlannedWorkouts,
    refetchOnWindowFocus: true,
    enabled: !!user?.userInfo.id,
  })

  return {
    plannedWorkouts,
    isLoadingPlannedWorkouts,
    isPlannedWorkoutsError,
  }
}
