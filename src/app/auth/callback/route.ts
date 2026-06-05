import { NextResponse } from "next/server"
import { createClient } from "@/src/lib/supabase/server"
import { cookies } from "next/headers"
import { db } from "@/src/lib/db"
import { usersTable } from "@/src/lib/db/schema/users"
import { eq } from "drizzle-orm"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  if (code) {
    const cookieStore = await cookies()
    const supabase = await createClient()

    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error("Auth error:", error.message)
    }

    if (!error && data?.user) {
      const user = data.user
      const [existingUser] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, user.id))

      if (!existingUser) {
        try {
          await db.insert(usersTable).values({
            id: user.id,
            email: user.email || "",
            full_name:
              user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              "Google User",
          })
          
          return NextResponse.redirect(`${origin}/profile`)
        } catch (dbErr) {
          console.error("Failed to provision OAuth user:", dbErr)
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
