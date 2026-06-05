"use server"

import { getCurrentUserInfo } from "@/src/features/auth"
import Events from "@/src/features/events/Events"

export default async function EventsPage() {
  const userInfo = await getCurrentUserInfo()

  if (!userInfo) {
    return <div>User information not found.</div>
  }

  return (
    <div className="container mx-auto p-4">
      <Events />
    </div>
  )
}
