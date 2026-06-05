import { pgTable, real, uuid, text, pgPolicy } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"
import { activities } from "./activities"
import { sql } from "drizzle-orm"

export const activityStreams = pgTable(
  "activity_streams",
  {
    id: uuid().defaultRandom().primaryKey(),
    activity_id: uuid()
      .references(() => activities.id, { onDelete: "cascade" })
      .notNull(),
    type: text().notNull(),
    data: real().array().notNull(),
  },
  (t) => [
    pgPolicy("Users can view own activity streams", {
      for: "select",
      using: sql`EXISTS (SELECT 1 FROM activities WHERE activities.id = ${t.activity_id} AND activities.user_id = auth.uid())`,
    }),
    pgPolicy("Users can insert own activity streams", {
      for: "insert",
      withCheck: sql`EXISTS (SELECT 1 FROM activities WHERE activities.id = ${t.activity_id} AND activities.user_id = auth.uid())`,
    }),
    pgPolicy("Users can update own activity streams", {
      for: "update",
      using: sql`EXISTS (SELECT 1 FROM activities WHERE activities.id = ${t.activity_id} AND activities.user_id = auth.uid())`,
    }),
    pgPolicy("Users can delete own activity streams", {
      for: "delete",
      using: sql`EXISTS (SELECT 1 FROM activities WHERE activities.id = ${t.activity_id} AND activities.user_id = auth.uid())`,
    }),
  ],
)

export const insertActivitySchema = createInsertSchema(activityStreams)
export const selectActivitySchema = createSelectSchema(activityStreams)

export type ActivityStream = typeof activityStreams.$inferSelect
export type InsertActivityStream = typeof activityStreams.$inferInsert
