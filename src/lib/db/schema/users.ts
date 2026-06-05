import { sql } from "drizzle-orm"
import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  pgPolicy,
} from "drizzle-orm/pg-core"
import { authenticatedRole } from "drizzle-orm/supabase"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"

export const usersTable = pgTable(
  "users",
  {
    id: uuid().primaryKey().defaultRandom(),
    email: text().notNull().unique(),
    full_name: text().notNull(),
    created_at: timestamp().defaultNow().notNull(),
    cycling_ftp: integer(),
    power_zones: integer().array(),
    threashold_heartrate: integer(),
    hearrate_zones: integer().array(),
  },
  (t) => [
    pgPolicy("Users can view all users", {
      for: "select",
      using: sql`true`,
    }),
    pgPolicy("Users can insert their own profile", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${t.id}`,
    }),
    pgPolicy("Users can update their own profile", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${t.id}`,
    }),
    pgPolicy("Users can delete their own profile", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${t.id}`,
    }),
  ],
)

export const insertUserSchema = createInsertSchema(usersTable)
export const selectUserSchema = createSelectSchema(usersTable)

export type User = typeof usersTable.$inferSelect
export type InsertUser = typeof usersTable.$inferInsert
