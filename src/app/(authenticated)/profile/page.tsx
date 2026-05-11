"use server"

import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query"
import { getRecentActivities } from "@/src/features/dashboard/actions"
import Dashboard from "@/src/features/dashboard/Dashboard"
import { createClient } from "@/src/lib/supabase/server"
import { SignOutButton } from "@/src/features/auth/components/signout-button"
import { redirect } from "next/navigation"

export default async function ProfilePage() {
  // const supabase = await createClient()

  // const {
  //   data: { user },
  //   error,
  // } = await supabase.auth.getUser()

  // if (error || !user) {
  //   redirect("/login")
  // }

  return (
    <h1>Hello profile page</h1>
    // <header className="flex justify-between items-center p-4 bg-white border-b">
    //   <div className="flex items-center gap-4">
    //     {user.user_metadata.avatar_url && (
    //       <img
    //         src={user.user_metadata.avatar_url}
    //         alt="Avatar"
    //         className="w-10 h-10 rounded-full"
    //       />
    //     )}
    //     <div>
    //       <p className="font-semibold">
    //         {user.user_metadata.full_name || "Athlete"}
    //       </p>
    //       <p className="text-sm text-slate-500">{user.email}</p>
    //     </div>
    //   </div>
    //   <SignOutButton />
    // </header>
  )
}
