"use server"

import { db } from "@/src/lib/db"
import { usersTable, insertUserSchema } from "@/src/lib/db/schema/users"
import { eq } from "drizzle-orm"
import { getCurrentUser } from "@/src/features/auth/functions"
import { revalidatePath } from "next/cache"
import z from "zod"

export async function createUser(formData: FormData) {
  const rawData = {
    email: formData.get("email"),
    fullName: formData.get("fullName"),
  }

  const parsedData = insertUserSchema.safeParse(rawData)

  if (!parsedData.success) {
    return { error: z.treeifyError(parsedData.error) }
  }

  const newUser = await db
    .insert(usersTable)
    .values(parsedData.data)
    .returning()

  return { success: true, user: newUser[0] }
}

export async function updateUserProfile(data: {
  cycling_ftp: number | null
  power_zones: number[] | null
  threashold_heartrate: number | null
  hearrate_zones: number[] | null
}) {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error("Unauthorized")
  }

  await db
    .update(usersTable)
    .set({
      cycling_ftp: data.cycling_ftp,
      power_zones: data.power_zones,
      threashold_heartrate: data.threashold_heartrate,
      hearrate_zones: data.hearrate_zones,
    })
    .where(eq(usersTable.id, user.id))

  revalidatePath("/profile")
  return { success: true }
}
