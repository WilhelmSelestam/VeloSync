import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getRecentActivities } from "@/src/features/integrations/intervals/actions"
import { useEffect } from "react"
import { createClient } from "@/src/lib/supabase/client"
import { useUser } from "../../auth/hooks/useUser"

export function useGetRecentActivities() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  const user = useUser()

  useEffect(() => {
    if (!user?.userInfo.id) return

    const channel = supabase
      .channel("activities_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "activities",
          filter: `user_id=eq.${user?.userInfo.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["activities"] })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [queryClient, supabase, user?.userInfo.id])

  const {
    data: activities,
    isLoading: isLoadingActivities,
    isError: isActivitiesError,
  } = useQuery({
    queryKey: ["activities"],
    queryFn: getRecentActivities,
    refetchOnWindowFocus: true,
    enabled: !!user?.userInfo.id,
  })

  return { activities, isLoadingActivities, isActivitiesError }
}
