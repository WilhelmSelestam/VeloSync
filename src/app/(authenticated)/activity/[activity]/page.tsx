"use server"

import Activity from "@/src/features/activity/Activity"

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ activity: string }>
}) {
  const { activity } = await params
  return <Activity />
}
