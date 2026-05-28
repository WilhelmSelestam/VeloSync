import {
  pgTable,
  integer,
  uuid,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"
import { usersTable } from "./users"

export const activities = pgTable("activities", {
  id: uuid().defaultRandom().primaryKey(),
  user_id: uuid()
    .notNull()
    .references(() => usersTable.id),
  provider_activity_id: text().notNull().unique(),
  name: text().notNull(),
  start_date_local: text().notNull(),
  average_heartrate: integer().notNull(),
  average_power: integer().notNull(),
  normalized_power: integer().notNull(),
  average_speed: real().notNull(),
  duration: integer().notNull(),
  distance: real().notNull(),
  moving_time: integer().notNull(),
  type: text().notNull(),
  provider: text(),
  description: text(),
})

export const syncState = pgTable("sync_state", {
  id: text().primaryKey(),
  user_id: uuid()
    .notNull()
    .references(() => usersTable.id),
  last_synced_at: timestamp().notNull(),
})

export const plannedWorkouts = pgTable("planned_workouts", {
  id: uuid().defaultRandom().primaryKey(),
  provider_activity_id: text().notNull().unique(),
  start_date_local: text().notNull(),
  type: text().notNull(),
  description: text(),
  name: text().notNull(),
  user_id: uuid()
    .notNull()
    .references(() => usersTable.id),
})

export const insertActivitySchema = createInsertSchema(activities)
export const selectActivitySchema = createSelectSchema(activities)

export type Activity = typeof activities.$inferSelect
export type InsertActivity = typeof activities.$inferInsert

export const insertPlannedWorkoutSchema = createInsertSchema(plannedWorkouts)
export const selectPlannedWorkoutSchema = createSelectSchema(plannedWorkouts)

export type PlannedWorkout = typeof plannedWorkouts.$inferSelect
export type InsertPlannedWorkout = typeof plannedWorkouts.$inferInsert
