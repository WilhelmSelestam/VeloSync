"use server"

import Activity from "@/src/features/activity/Activity"
import { getCurrentUserInfo } from "@/src/features/auth/functions"
import { getActivity } from "@/src/features/dashboard/actions"
import { redirect } from "next/navigation"

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ activityId: string }>
}) {
  const activityId = (await searchParams).activityId

  const userInfo = await getCurrentUserInfo()

  const activity = await getActivity(activityId)

  if (!userInfo) {
    redirect("/login")
  }

  return <Activity userInfo={userInfo} activity={activity} />
}
