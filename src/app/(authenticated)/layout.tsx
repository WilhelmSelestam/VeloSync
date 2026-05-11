import { redirect } from "next/navigation"
import { PageHeader } from "../components/PageHeader"
import { UserProvider } from "@/src/features/auth/hooks/use-user"
import { getCurrentUser } from "@/src/features/auth/functions"

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <UserProvider user={user}>
      <PageHeader user={user} />
      {children}
    </UserProvider>
  )
}
