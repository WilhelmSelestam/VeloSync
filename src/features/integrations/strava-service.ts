import { db } from "@/src/lib/db"
import { userIntegrations } from "@/src/lib/db/schema/userIntegrations"
import { eq, and, sql } from "drizzle-orm"
import { z } from "zod"

const StravaTokenResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  expires_at: z.number(),
  athlete: z.object({
    id: z.number(),
  }),
})

type ConnectionResult =
  | { success: true }
  | { success: false; error: "api_failed" | "validation_failed" | "db_error" }

export async function connectStravaAccount(
  userId: string,
  code: string,
): Promise<ConnectionResult> {
  try {
    const tokenResponse = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET,
        code,
        grant_type: "authorization_code",
      }),
    })

    if (!tokenResponse.ok) return { success: false, error: "api_failed" }

    const rawData = await tokenResponse.json()

    const parsed = StravaTokenResponseSchema.safeParse(rawData)
    if (!parsed.success) return { success: false, error: "validation_failed" }

    const data = parsed.data

    const [existingIntegration] = await db
      .select({
        id: userIntegrations.id,
        secretId: userIntegrations.encrypted_api_key_id,
      })
      .from(userIntegrations)
      .where(
        and(
          eq(userIntegrations.user_id, userId),
          eq(userIntegrations.provider_name, "strava"),
        ),
      )

    if (existingIntegration) {
      if (existingIntegration.secretId) {
        await db.execute(
          sql`SELECT vault.update_secret(${existingIntegration.secretId}, ${data.access_token})`,
        )
      }

      await db
        .update(userIntegrations)
        .set({
          refresh_token: data.refresh_token,
          expires_at: data.expires_at,
          external_user_id: data.athlete.id.toString(),
        })
        .where(eq(userIntegrations.id, existingIntegration.id))
    } else {
      const secretResult = await db.execute(
        sql`SELECT vault.create_secret(${data.access_token}, 'strava_access_token') AS id`,
      )

      const newSecretId = secretResult[0].id as string

      await db.insert(userIntegrations).values({
        user_id: userId,
        provider_name: "strava",
        external_user_id: data.athlete.id.toString(),
        encrypted_api_key_id: newSecretId,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
      })
    }

    return { success: true }
  } catch (error) {
    console.error("[Strava Connection Error]:", error)
    return { success: false, error: "db_error" }
  }
}
