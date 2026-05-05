import { pgTable, integer, real, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"

export const activities = pgTable("activities", {
  id: text().primaryKey(),
  name: text().notNull(),
  start_date_local: text(),
  average_heartrate: integer(),
  average_power: integer(),
  normalized_power: integer(),
  average_speed: real(),
  duration: integer(),
  distance: real(),
  moving_time: integer(),
  description: text(),
})

export const syncState = pgTable("sync_state", {
  id: text().primaryKey(),
  last_synced_at: timestamp().notNull(),
})

export const insertActivitySchema = createInsertSchema(activities)
export const selectActivitySchema = createSelectSchema(activities)

export type ActivityData = typeof activities.$inferSelect
