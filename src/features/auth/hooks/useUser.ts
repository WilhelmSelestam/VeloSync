"use client"

import { useContext } from "react"
import { UserContext } from "@/src/features/auth/context/UserProvider"

export function useUser() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}
