import { redirect } from "next/navigation"
import { PageHeader } from "../components/PageHeader"
import { UserProvider } from "@/src/features/auth/context/UserProvider"
import {
  getCurrentUser,
  getCurrentUserInfo,
} from "@/src/features/auth/functions"

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  const userInfo = await getCurrentUserInfo()

  if (!user || !userInfo) {
    redirect("/login")
  }

  return (
    <UserProvider user={user} userInfo={userInfo}>
      <PageHeader user={user} />
      {children}
    </UserProvider>
  )
}
