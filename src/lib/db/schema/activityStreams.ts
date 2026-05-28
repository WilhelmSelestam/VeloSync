import { pgTable, real, uuid, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"
import { activities } from "./activities"

export const activityStreams = pgTable("activity_streams", {
  id: uuid().defaultRandom().primaryKey(),
  activity_id: uuid()
    .references(() => activities.id, { onDelete: "cascade" })
    .notNull(),
  type: text().notNull(),
  data: real().array().notNull(),
})

export const insertActivitySchema = createInsertSchema(activityStreams)
export const selectActivitySchema = createSelectSchema(activityStreams)

export type ActivityStream = typeof activityStreams.$inferSelect
export type InsertActivityStream = typeof activityStreams.$inferInsert
