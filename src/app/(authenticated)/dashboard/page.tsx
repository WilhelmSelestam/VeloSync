"use server"

import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query"
import { getUnifiedDashboardWorkouts } from "@/src/features/dashboard"
import { Dashboard } from "@/src/features/dashboard"

export default async function DashboardPage(props: {
  searchParams: Promise<{ layoutState?: string }>
}) {
  const searchParams = await props.searchParams
  const layoutState = searchParams.layoutState

  const queryClient = new QueryClient()

  await queryClient.prefetchQuery({
    queryKey: ["unified-workouts"],
    queryFn: getUnifiedDashboardWorkouts,
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Dashboard layoutState={layoutState} />
    </HydrationBoundary>
  )
}
