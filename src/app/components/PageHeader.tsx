"use server"

import { SignOutButton } from "@/src/features/auth/components/signout-button"
import { User } from "@supabase/supabase-js"
import Link from "next/link"

interface PageHeaderProps {
  user: User
}

export async function PageHeader({ user }: PageHeaderProps) {
  return (
    <header className="flex justify-between items-center p-4 bg-white border-b">
      <div className="flex items-center gap-4">
        {user.user_metadata?.avatar_url && (
          <Link href="/profile">
            <img
              src={user.user_metadata.avatar_url}
              alt="Avatar"
              className="w-10 h-10 rounded-full hover:ring-2 hover:ring-primary transition-all cursor-pointer"
            />
          </Link>
        )}
        <div>
          <p className="font-semibold">
            {user.user_metadata?.full_name || "Athlete"}
          </p>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-sm font-medium hover:underline">
          Dashboard
        </Link>
        <Link href="/events" className="text-sm font-medium hover:underline">
          Events
        </Link>
        <SignOutButton />
      </div>
    </header>
  )
}
