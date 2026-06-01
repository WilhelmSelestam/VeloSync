import { db } from "@/src/lib/db"
import {
  userIntegrations,
  decryptedSecrets,
} from "@/src/lib/db/schema/userIntegrations"
import { eq, sql } from "drizzle-orm"

export async function refreshStravaToken(
  integrationId: string,
  currentRefreshToken: string,
) {
  const params = new URLSearchParams({
    client_id: process.env.STRAVA_CLIENT_ID!,
    client_secret: process.env.STRAVA_CLIENT_SECRET!,
    grant_type: "refresh_token",
    refresh_token: currentRefreshToken,
  })

  const res = await fetch("https://www.strava.com/api/v3/oauth/token", {
    method: "POST",
    body: params,
  })

  if (!res.ok) {
    throw new Error(
      "Failed to refresh Strava token. User may need to re-authenticate.",
    )
  }

  const data = await res.json()

  const [integration] = await db
    .select()
    .from(userIntegrations)
    .where(eq(userIntegrations.id, integrationId))
    .limit(1)

  if (integration?.encrypted_api_key_id) {
    await db.execute(
      sql`SELECT vault.update_secret(${integration.encrypted_api_key_id}, ${data.access_token})`,
    )
  }

  await db
    .update(userIntegrations)
    .set({
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
    })
    .where(eq(userIntegrations.id, integrationId))

  return data.access_token
}

export function getStravaAuthUrl() {
  const url = new URL("https://www.strava.com/oauth/authorize")
  url.searchParams.append("client_id", process.env.STRAVA_CLIENT_ID!)
  url.searchParams.append(
    "redirect_uri",
    "http://localhost:3000/api/auth/strava/callback",
  )
  url.searchParams.append("response_type", "code")
  url.searchParams.append("scope", "read_all,activity:read_all")

  return url.toString()
}
