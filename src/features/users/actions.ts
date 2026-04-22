"use server"

import { db } from "@/src/lib/db"
import { usersTable, insertUserSchema } from "@/src/lib/db/schema/users"

export async function createUser(formData: FormData) {
  const rawData = {
    email: formData.get("email"),
    fullName: formData.get("fullName"),
  }

  const parsedData = insertUserSchema.safeParse(rawData)

  if (!parsedData.success) {
    return { error: parsedData.error.flatten() }
  }

  const newUser = await db
    .insert(usersTable)
    .values(parsedData.data)
    .returning()

  return { success: true, user: newUser[0] }
}
