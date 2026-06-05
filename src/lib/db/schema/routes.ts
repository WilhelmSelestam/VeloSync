import {
  pgTable,
  text,
  real,
  integer,
  uuid,
  pgPolicy,
  json,
} from "drizzle-orm/pg-core"
import { usersTable } from "./users"
import { sql } from "drizzle-orm"
import { authenticatedRole } from "drizzle-orm/supabase"

export const StravaRoutes = pgTable(
  "saved_routes",
  {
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
    latlng_stream: json("latlng_stream").$type<[number, number][]>(),
    type: integer(),
    sub_type: integer(),
  },
  (t) => [
    pgPolicy(`Users have full access to their own integrations`, {
      for: "all",
      to: authenticatedRole,
      using: sql`(auth.uid() = ${t.user_id})`,
      withCheck: sql`(auth.uid() = ${t.user_id})`,
    }),
  ],
)

export type StravaRoute = typeof StravaRoutes.$inferSelect
