import {
  pgTable,
  integer,
  uuid,
  real,
  text,
  timestamp,
  pgPolicy,
} from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod"
import { usersTable } from "./users"
import { sql } from "drizzle-orm"
import { authenticatedRole } from "drizzle-orm/supabase"

export const activities = pgTable(
  "activities",
  {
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
    tss: integer().notNull(),
  },
  (t) => [
    pgPolicy(`Users have full access to their own activities`, {
      for: "all",
      to: authenticatedRole,
      using: sql`(auth.uid() = ${t.user_id})`,
      withCheck: sql`(auth.uid() = ${t.user_id})`,
    }),
  ],
)

export const syncState = pgTable(
  "sync_state",
  {
    id: text().primaryKey(),
    user_id: uuid()
      .notNull()
      .references(() => usersTable.id),
    last_synced_at: timestamp().notNull(),
  },
  (t) => [
    pgPolicy(`Users have full access to their own sync state`, {
      for: "all",
      to: authenticatedRole,
      using: sql`(auth.uid() = ${t.user_id})`,
      withCheck: sql`(auth.uid() = ${t.user_id})`,
    }),
  ],
)

export const plannedWorkouts = pgTable(
  "planned_workouts",
  {
    id: uuid().defaultRandom().primaryKey(),
    provider_activity_id: text().notNull().unique(),
    start_date_local: text().notNull(),
    type: text().notNull(),
    description: text(),
    name: text().notNull(),
    user_id: uuid()
      .notNull()
      .references(() => usersTable.id),
  },
  (t) => [
    pgPolicy(`Users have full access to their own planned workouts`, {
      for: "all",
      to: authenticatedRole,
      using: sql`(auth.uid() = ${t.user_id})`,
      withCheck: sql`(auth.uid() = ${t.user_id})`,
    }),
  ],
)

export const insertActivitySchema = createInsertSchema(activities)
export const selectActivitySchema = createSelectSchema(activities)

export type Activity = typeof activities.$inferSelect
export type InsertActivity = typeof activities.$inferInsert

export const insertPlannedWorkoutSchema = createInsertSchema(plannedWorkouts)
export const selectPlannedWorkoutSchema = createSelectSchema(plannedWorkouts)

export type PlannedWorkout = typeof plannedWorkouts.$inferSelect
export type InsertPlannedWorkout = typeof plannedWorkouts.$inferInsert
