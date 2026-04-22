"use client"

import { createClient } from "@/src/lib/supabase/client"
import { useRouter } from "next/navigation"

export function SignOutButton() {
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <button
      onClick={handleSignOut}
      className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2"
    >
      Sign Out
    </button>
  )
}
