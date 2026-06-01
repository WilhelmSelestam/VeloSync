import { pgTable, text, real, integer, uuid } from "drizzle-orm/pg-core"
import { usersTable } from "./users"

export const savedRoutes = pgTable("saved_routes", {
  id: uuid().defaultRandom().primaryKey(),
  user_id: uuid()
    .notNull()
    .references(() => usersTable.id),
  provider_route_id: text().notNull().unique(),
  name: text().notNull(),
  description: text(),
  distance: real().notNull(),
  elevation_gain: real().notNull(),
  estimated_moving_time: integer(),
  polyline: text(),
  type: integer(),
  sub_type: integer(),
})

export type SavedRoute = typeof savedRoutes.$inferSelect
