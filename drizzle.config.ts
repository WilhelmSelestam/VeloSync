// import { defineConfig } from "drizzle-kit"
// import * as dotenv from "dotenv"

// dotenv.config({ path: [".env.local", ".env"] })

// export default defineConfig({
//   // schema: "./src/lib/db/schema/*",
//   schema: "./src/lib/db/schema/**/*.ts",
//   out: "./supabase/migrations",
//   dialect: "postgresql",
//   dbCredentials: {
//     url: process.env.DATABASE_URL!,
//   },
//   // schemaFilter: ["public"],
// })

import { defineConfig } from "drizzle-kit"
import * as dotenv from "dotenv"

dotenv.config({ path: ".env.local" })

export default defineConfig({
  schema: "./src/lib/db/schema/*",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  schemaFilter: ["public"],
})
