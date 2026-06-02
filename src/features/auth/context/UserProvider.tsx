"use client"

import { createContext } from "react"
import { User } from "@supabase/supabase-js"
import { User as UserInfo } from "@/src/lib/db/schema/users"

export type UserContextType = {
  user: User
  userInfo: UserInfo
}

export const UserContext = createContext<UserContextType | null>(null)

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
