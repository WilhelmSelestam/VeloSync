"use client"

import { useQuery } from "@tanstack/react-query"
import { getRoute } from "../actions"

export function useGetRoute(routeId: string | null) {
  return useQuery({
    queryKey: ["route", routeId],
    queryFn: async () => {
      return await getRoute(routeId!)
    },
    enabled: !!routeId,
  })
}
