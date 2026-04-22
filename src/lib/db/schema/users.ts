import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { z } from "zod"

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const insertUserSchema = createInsertSchema(usersTable, {
  email: (schema) => schema.email("Invalid email address"),
  fullName: (schema) => schema.min(2, "Name is too short"),
})

export const selectUserSchema = createSelectSchema(usersTable)

export type InsertUser = z.infer<typeof insertUserSchema>
export type User = z.infer<typeof selectUserSchema>
