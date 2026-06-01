import { db } from "@/src/lib/db"
import { usersTable } from "@/src/lib/db/schema/users"
import { createClient } from "@/src/lib/supabase/server"
import { eq } from "drizzle-orm"
import { cache } from "react"

export const getCurrentUser = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
})

export const getCurrentUserInfo = cache(async () => {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  const [userInfo] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, user.id))

  return userInfo
})
