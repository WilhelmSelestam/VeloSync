"use client"

import { useQuery } from "@tanstack/react-query"
import { getEvents } from "../actions"

export function useGetEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      return await getEvents()
    },
  })
}
