CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"provider_activity_id" text NOT NULL,
	"name" text NOT NULL,
	"start_date_local" text NOT NULL,
	"average_heartrate" integer NOT NULL,
	"average_power" integer NOT NULL,
	"normalized_power" integer NOT NULL,
	"average_speed" real NOT NULL,
	"duration" integer NOT NULL,
	"distance" real NOT NULL,
	"moving_time" integer NOT NULL,
	"provider" text,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "sync_state" (
	"id" text PRIMARY KEY,
	"last_synced_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "activityStreams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"activity_id" uuid NOT NULL,
	"type" text NOT NULL,
	"data" real[] NOT NULL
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
ALTER TABLE "activityStreams" ADD CONSTRAINT "activityStreams_activity_id_activities_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;