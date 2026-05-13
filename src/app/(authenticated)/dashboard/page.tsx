"use server"

import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query"
import { getRecentActivities } from "@/src/features/dashboard/actions"
import Dashboard from "@/src/features/dashboard/Dashboard"

export default async function DashboardPage(props: {
  searchParams: Promise<{ layoutState?: string }>
}) {
  const searchParams = await props.searchParams
  const layoutState = searchParams.layoutState

  const queryClient = new QueryClient()

  await queryClient.prefetchQuery({
    queryKey: ["activities"],
    queryFn: getRecentActivities,
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Dashboard layoutState={layoutState} />
    </HydrationBoundary>
  )
}
