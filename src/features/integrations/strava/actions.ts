"use server"

import { db } from "@/src/lib/db"
import { StravaRoutes } from "@/src/lib/db/schema/routes"
import {
  userIntegrations,
  decryptedSecrets,
} from "@/src/lib/db/schema/userIntegrations"
import { StravaRoutesResponseSchema } from "./types"
import { getCurrentUser } from "@/src/features/auth/functions"
import { eq, and, sql } from "drizzle-orm"
import { UUID } from "crypto"
import { redirect } from "next/navigation"
import { z } from "zod"

const STRAVA_BASE_URL = "https://www.strava.com/api/v3"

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

export async function getStravaAuthUrl() {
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

export async function redirectToStravaAuth() {
  const url = await getStravaAuthUrl()
  redirect(url)
}

async function getStravaAuth() {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const [integration] = await db
    .select({
      id: userIntegrations.id,
      athleteId: userIntegrations.external_user_id,
      accessToken: decryptedSecrets.decrypted_secret,
      refreshToken: userIntegrations.refresh_token,
      expiresAt: userIntegrations.expires_at,
    })
    .from(userIntegrations)
    .innerJoin(
      decryptedSecrets,
      eq(userIntegrations.encrypted_api_key_id, decryptedSecrets.id),
    )
    .where(
      and(
        eq(userIntegrations.user_id, user.id),
        eq(userIntegrations.provider_name, "strava"),
      ),
    )

  if (!integration) throw new Error("Strava integration not found")

  const nowUnix = Math.floor(Date.now() / 1000)
  let activeToken = integration.accessToken

  if (integration.expiresAt && integration.expiresAt < nowUnix + 300) {
    if (!integration.refreshToken) throw new Error("No refresh token available")

    // Token is stale, rotate it immediately
    activeToken = await refreshStravaToken(
      integration.id,
      integration.refreshToken,
    )
  }

  return {
    athleteId: integration.athleteId,
    accessToken: activeToken,
    userId: user.id,
  }
}

export async function handleStravaIntegration() {
  try {
    await getStravaAuth()
    await fetchAndStoreStravaRoutes()
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Unauthorized" ||
        error.message === "Strava integration not found" ||
        error.message === "No refresh token available")
    ) {
      const url = await getStravaAuthUrl()
      redirect(url)
    }
    console.error("Strava integration failed:", error)
    throw error
  }
}

export async function fetchRouteStream(routeId: string, accessToken: string) {
  try {
    const res = await fetch(`${STRAVA_BASE_URL}/routes/${routeId}/streams`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    })

    if (!res.ok) {
      console.error(
        `Failed to fetch stream for route ${routeId}:`,
        res.statusText,
      )
      return null
    }

    const data: any[] = await res.json()
    const latlngStream = data.find((stream) => stream.type === "latlng")
    if (latlngStream && Array.isArray(latlngStream.data)) {
      return latlngStream.data as [number, number][]
    }
  } catch (error) {
    console.error(`Error fetching stream for route ${routeId}:`, error)
  }
  return null
}

export async function fetchAndStoreStravaRoutes() {
  const auth = await getStravaAuth()

  const params = new URLSearchParams({
    page: "1",
    per_page: "50",
  })

  try {
    const res = await fetch(
      `${STRAVA_BASE_URL}/athletes/${auth.athleteId}/routes?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${auth.accessToken}` },
        cache: "no-store",
      },
    )

    if (!res.ok) throw new Error("Strava API failed: " + res.statusText)

    const rawData = await res.json()
    const validatedRoutes = StravaRoutesResponseSchema.parse(rawData)

    const routesToInsert = await Promise.all(
      validatedRoutes.map(async (route) => {
        const stream = await fetchRouteStream(route.id_str, auth.accessToken!)
        return {
          user_id: auth.userId as UUID,
          provider_route_id: route.id_str,
          name: route.name,
          description: route.description || null,
          distance: route.distance,
          elevation_gain: route.elevation_gain,
          estimated_moving_time: route.estimated_moving_time || 0,
          polyline: route.map?.summary_polyline || null,
          latlng_stream: stream,
          type: route.type,
          sub_type: route.sub_type,
        }
      }),
    )

    if (routesToInsert.length > 0) {
      const saved = await db
        .insert(StravaRoutes)
        .values(routesToInsert)
        .onConflictDoUpdate({
          target: StravaRoutes.provider_route_id,
          set: {
            name: sql`excluded.name`,
            description: sql`excluded.description`,
            polyline: sql`excluded.polyline`,
            latlng_stream: sql`excluded.latlng_stream`,
          },
        })
        .returning()

      return saved
    }
  } catch (error) {
    console.error("Failed to sync Strava routes:", error)
  }

  return []
}
