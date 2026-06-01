import {
  pgTable,
  pgSchema,
  uuid,
  text,
  timestamp,
  unique,
  pgView,
  pgPolicy,
  integer,
} from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"
import { usersTable } from "./users"
import { relations } from "drizzle-orm/_relations"
import { authenticatedRole, serviceRole } from "drizzle-orm/supabase"
import { sql } from "drizzle-orm"

export const vaultSchema = pgSchema("vault")

export const vaultSecrets = vaultSchema.table("secrets", {
  id: uuid().primaryKey(),
  name: text(),
  description: text(),
  secret: text(),
  key_id: uuid(),
  createdAt: timestamp("created_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
})

export const decryptedSecrets = vaultSchema
  .view("decrypted_secrets", {
    id: uuid(),
    name: text(),
    description: text(),
    secret: text(),
    decrypted_secret: text(),
    key_id: uuid(),
  })
  .existing()

export const userIntegrations = pgTable(
  "user_integrations",
  {
    id: uuid().primaryKey().defaultRandom(),
    user_id: uuid()
      .references(() => usersTable.id, { onDelete: "cascade" })
      .notNull(),
    external_user_id: text().notNull(),
    provider_name: text().notNull(),
    encrypted_api_key_id: uuid().notNull(),
    created_at: timestamp().defaultNow().notNull(),
    refresh_token: text(),
    expires_at: integer(),
  },
  (t) => [
    unique("user_provider_unique").on(t.user_id, t.provider_name),
    pgPolicy(`Users can access their own integrations`, {
      as: "permissive",
      for: "all",
      to: authenticatedRole,
      using: sql`(auth.uid() = user_id)`,
      withCheck: sql`(auth.uid() = user_id)`,
    }),
  ],
)

export const userIntegrationsRelations = relations(
  userIntegrations,
  ({ one }) => ({
    secret: one(vaultSecrets, {
      fields: [userIntegrations.encrypted_api_key_id],
      references: [vaultSecrets.id],
    }),
  }),
)

export const insertUserIntegrationsSchema = createInsertSchema(userIntegrations)
export const selectUserIntegrationsSchema = createSelectSchema(userIntegrations)

export type UserIntegrations = typeof userIntegrations.$inferSelect
export type InsertUserIntegrations = typeof userIntegrations.$inferInsert
