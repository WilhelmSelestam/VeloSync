"use server"

import { db } from "@/src/lib/db"
import { savedRoutes } from "@/src/lib/db/schema/routes"
import {
  userIntegrations,
  decryptedSecrets,
} from "@/src/lib/db/schema/userIntegrations"
import { StravaRoutesResponseSchema } from "@/src/features/types/strava"
import { getCurrentUser } from "@/src/features/auth/functions"
import { eq, and, sql } from "drizzle-orm"
import { UUID } from "crypto"
import { refreshStravaToken, getStravaAuthUrl } from "../auth/strava-auth"
import { redirect } from "next/navigation"

const STRAVA_BASE_URL = "https://www.strava.com/api/v3"

export async function redirectToStravaAuth() {
  const url = getStravaAuthUrl()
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
    accessToken: integration.accessToken,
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
      const url = getStravaAuthUrl()
      redirect(url)
    }
    console.error("Strava integration failed:", error)
    throw error
  }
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

    const routesToInsert = validatedRoutes.map((route) => ({
      user_id: auth.userId as UUID,
      provider_route_id: route.id_str,
      name: route.name,
      description: route.description || null,
      distance: route.distance,
      elevation_gain: route.elevation_gain,
      estimated_moving_time: route.estimated_moving_time || 0,
      polyline: route.map?.summary_polyline || null,
      type: route.type,
      sub_type: route.sub_type,
    }))

    if (routesToInsert.length > 0) {
      const saved = await db
        .insert(savedRoutes)
        .values(routesToInsert)
        .onConflictDoUpdate({
          target: savedRoutes.provider_route_id,
          set: {
            name: sql`excluded.name`,
            description: sql`excluded.description`,
            polyline: sql`excluded.polyline`,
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
