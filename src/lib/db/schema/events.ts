import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  pgPolicy,
} from "drizzle-orm/pg-core"
import { usersTable } from "./users"
import { StravaRoutes } from "./routes"
import { createInsertSchema } from "drizzle-orm/zod"
import z from "zod"
import { sql } from "drizzle-orm"
import { authenticatedRole } from "drizzle-orm/supabase"

export const events = pgTable(
  "events",
  {
    id: uuid().defaultRandom().primaryKey(),
    created_by: uuid()
      .notNull()
      .references(() => usersTable.id),
    title: text().notNull(),
    description: text(),
    start_time: timestamp({
      withTimezone: true,
      mode: "string",
    }).notNull(),
    meeting_point: text().notNull(),
    route_id: uuid().references(() => StravaRoutes.id),
    target_speed_kph: integer().notNull(),
  },
  (t) => [
    pgPolicy("Users can view all events", {
      for: "select",
      using: sql`true`,
    }),
    pgPolicy("Users can insert their own event", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${t.created_by}`,
    }),
    pgPolicy("Users can update their own events", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${t.created_by}`,
    }),
    pgPolicy("Users can delete their own events", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${t.created_by}`,
    }),
  ],
)

export const insertEventSchema = createInsertSchema(events, {
  target_speed_kph: z.coerce.number().int(),
})

export type Event = typeof events.$inferSelect
export type InsertEvent = typeof events.$inferInsert

export const eventAttendees = pgTable(
  "event_attendees",
  {
    event_id: uuid()
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    user_id: uuid()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    linked_planned_workout_id: uuid(),
  },
  (t) => [
    pgPolicy("Users can view all event attendees", {
      for: "select",
      using: sql`true`,
    }),
    pgPolicy("Users can insert their own event attendence", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${t.user_id}`,
    }),
    pgPolicy("Users can update their own event attendence", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${t.user_id}`,
    }),
    pgPolicy("Users can delete their own event attendence", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${t.user_id}`,
    }),
  ],
)
