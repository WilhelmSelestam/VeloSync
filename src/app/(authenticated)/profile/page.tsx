"use server"

import { getCurrentUserInfo } from "@/src/features/auth/functions"
import { getUserConnectedIntegrations } from "@/src/features/actions/integrations"
import Profile from "@/src/features/profile/Profile"

export default async function ProfilePage() {
  const userInfo = await getCurrentUserInfo()
  const connectedIntegrations = await getUserConnectedIntegrations()

  if (!userInfo) {
    return <div>User information not found.</div>
  }

  return (
    <div className="container mx-auto p-4">
      <Profile user={userInfo} connectedIntegrations={connectedIntegrations} />
    </div>
  )
}
