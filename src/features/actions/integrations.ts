"use server"

import { db } from "@/src/lib/db"
import { userIntegrations } from "@/src/lib/db/schema/userIntegrations"
import { sql, eq } from "drizzle-orm"
import { getCurrentUser } from "@/src/features/auth/functions"

export async function getUserConnectedIntegrations() {
  const user = await getCurrentUser()
  if (!user) return []

  const integrations = await db
    .select({ provider_name: userIntegrations.provider_name })
    .from(userIntegrations)
    .where(eq(userIntegrations.user_id, user.id))

  return integrations.map((i) => i.provider_name)
}

export async function connectIntegration(
  providerName: string,
  externalUserId: string,
  apiKey: string,
) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const vaultResult = await db.execute(sql`
    SELECT vault.create_secret(
      ${apiKey}, 
      ${`API Key for ${providerName} - User: ${user.id}`}
    ) as secret_id
  `)

  const secretId = vaultResult[0].secret_id as string

  if (!secretId) throw new Error("Failed to encrypt API key")

  await db
    .insert(userIntegrations)
    .values({
      user_id: user.id,
      external_user_id: externalUserId,
      provider_name: providerName,
      encrypted_api_key_id: secretId,
    })
    .onConflictDoUpdate({
      target: [userIntegrations.user_id, userIntegrations.provider_name],
      set: {
        external_user_id: externalUserId,
        encrypted_api_key_id: secretId,
      },
    })

  return { success: true, message: "Integration successfully connected!" }
}
