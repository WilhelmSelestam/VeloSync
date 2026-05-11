"use server"

import { SignOutButton } from "@/src/features/auth/components/signout-button"
import { User } from "@supabase/supabase-js"

interface PageHeaderProps {
  user: User
}

export async function PageHeader({ user }: PageHeaderProps) {
  return (
    <header className="flex justify-between items-center p-4 bg-white border-b">
      <div className="flex items-center gap-4">
        {user.user_metadata?.avatar_url && (
          <img
            src={user.user_metadata.avatar_url}
            alt="Avatar"
            className="w-10 h-10 rounded-full"
          />
        )}
        <div>
          <p className="font-semibold">
            {user.user_metadata?.full_name || "Athlete"}
          </p>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>
      </div>
      <SignOutButton />
    </header>
  )
}
