import { createClient } from "@/src/lib/supabase/server"
import { db } from "@/src/lib/db"
import { notesTable } from "@/src/lib/db/schema/users"
import { eq } from "drizzle-orm"

export async function getUserNotes() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error("Unauthorized")
  }

  const userNotes = await db
    .select()
    .from(notesTable)
    .where(eq(notesTable.userId, user.id))

  return userNotes
}

export async function createNote() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error("Unauthorized")
  }

  await db.insert(notesTable).values({
    title: "test title",
    content: "test content",
    userId: user.id,
  })
}
