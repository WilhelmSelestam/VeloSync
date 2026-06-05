"use client"

import { useQuery } from "@tanstack/react-query"
import { getUserRoutes } from "../actions"

export function useGetUserRoutes() {
  return useQuery({
    queryKey: ["userRoutes"],
    queryFn: async () => {
      return await getUserRoutes()
    },
  })
}
