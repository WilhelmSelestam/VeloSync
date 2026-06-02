import { pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core"
import { usersTable } from "./users"
import { savedRoutes } from "./routes"

export const clubEvents = pgTable("club_events", {
  id: uuid().defaultRandom().primaryKey(),
  created_by: uuid()
    .notNull()
    .references(() => usersTable.id),
  title: text().notNull(),
  description: text(),
  start_time: timestamp().notNull(),
  meeting_point: text().notNull(),
  route_id: uuid().references(() => savedRoutes.id),
  target_speed_kph: integer(),
})

export const eventAttendees = pgTable("event_attendees", {
  event_id: uuid()
    .notNull()
    .references(() => clubEvents.id, { onDelete: "cascade" }),
  user_id: uuid()
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  linked_planned_workout_id: uuid(),
})
