CREATE TABLE "activities" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"start_date_local" text,
	"average_heartrate" integer,
	"average_power" integer,
	"normalized_power" integer,
	"average_speed" integer,
	"duration" integer,
	"distance" integer,
	"moving_time" integer,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "sync_state" (
	"id" text PRIMARY KEY,
	"last_synced_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"title" text NOT NULL,
	"content" text,
	"user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" text NOT NULL UNIQUE,
	"full_name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;