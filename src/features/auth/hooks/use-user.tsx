"use client"

import { createContext, useContext } from "react"
import { User } from "@supabase/supabase-js"
import { User as UserInfo } from "@/src/lib/db/schema/users"

type UserContextType = {
  user: User
  userInfo: UserInfo
}

const UserContext = createContext<UserContextType | null>(null)

export function UserProvider({
  user,
  userInfo,
  children,
}: {
  user: User
  userInfo: UserInfo
  children: React.ReactNode
}) {
  return (
    <UserContext.Provider value={{ user, userInfo }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}
