import { pgTable, uuid, text, timestamp, integer } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  full_name: text().notNull(),
  created_at: timestamp().defaultNow().notNull(),
  cycling_ftp: integer(),
  power_zones: integer().array(),
  threashold_heartrate: integer(),
  hearrate_zones: integer().array(),
})

export const insertUserSchema = createInsertSchema(usersTable)
export const selectUserSchema = createSelectSchema(usersTable)

export type User = typeof usersTable.$inferSelect
export type InsertUser = typeof usersTable.$inferInsert

export const notesTable = pgTable("notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  content: text("content"),
  userId: uuid("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})
