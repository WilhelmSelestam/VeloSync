"use server"

import { getCurrentUserInfo } from "@/src/features/auth"
import { getUserConnectedIntegrations } from "@/src/features/integrations"
import { Profile } from "@/src/features/profile"
import ClubEvents from "@/src/features/events/Events"

export default async function EventsPage() {
  const userInfo = await getCurrentUserInfo()
  // const connectedIntegrations = await getUserConnectedIntegrations()

  if (!userInfo) {
    return <div>User information not found.</div>
  }

  return (
    <div className="container mx-auto p-4">
      <ClubEvents />
    </div>
  )
}
