CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"provider_activity_id" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"start_date_local" text NOT NULL,
	"average_heartrate" integer NOT NULL,
	"average_power" integer NOT NULL,
	"normalized_power" integer NOT NULL,
	"average_speed" real NOT NULL,
	"duration" integer NOT NULL,
	"distance" real NOT NULL,
	"moving_time" integer NOT NULL,
	"type" text NOT NULL,
	"provider" text,
	"description" text,
	"tss" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "activities" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "planned_workouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"provider_activity_id" text NOT NULL UNIQUE,
	"start_date_local" text NOT NULL,
	"type" text NOT NULL,
	"description" text,
	"name" text NOT NULL,
	"user_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "planned_workouts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sync_state" (
	"id" text PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"last_synced_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sync_state" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "activity_streams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"activity_id" uuid NOT NULL,
	"type" text NOT NULL,
	"data" real[] NOT NULL
);
--> statement-breakpoint
ALTER TABLE "activity_streams" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "event_attendees" (
	"event_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"linked_planned_workout_id" uuid
);
--> statement-breakpoint
ALTER TABLE "event_attendees" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"created_by" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"start_time" timestamp with time zone NOT NULL,
	"meeting_point" text NOT NULL,
	"route_id" uuid,
	"target_speed_kph" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "saved_routes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"provider_route_id" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"description" text,
	"distance" real NOT NULL,
	"elevation_gain" real NOT NULL,
	"estimated_moving_time" integer,
	"polyline" text,
	"type" integer,
	"sub_type" integer
);
--> statement-breakpoint
ALTER TABLE "saved_routes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "user_integrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"external_user_id" text NOT NULL,
	"provider_name" text NOT NULL,
	"encrypted_api_key_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"refresh_token" text,
	"expires_at" integer,
	CONSTRAINT "user_provider_unique" UNIQUE("user_id","provider_name")
);
--> statement-breakpoint
ALTER TABLE "user_integrations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" text NOT NULL UNIQUE,
	"full_name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"cycling_ftp" integer,
	"power_zones" integer[],
	"threashold_heartrate" integer,
	"hearrate_zones" integer[]
);
--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "planned_workouts" ADD CONSTRAINT "planned_workouts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "sync_state" ADD CONSTRAINT "sync_state_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "activity_streams" ADD CONSTRAINT "activity_streams_activity_id_activities_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "event_attendees" ADD CONSTRAINT "event_attendees_event_id_events_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "event_attendees" ADD CONSTRAINT "event_attendees_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_route_id_saved_routes_id_fkey" FOREIGN KEY ("route_id") REFERENCES "saved_routes"("id");--> statement-breakpoint
ALTER TABLE "saved_routes" ADD CONSTRAINT "saved_routes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "user_integrations" ADD CONSTRAINT "user_integrations_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
CREATE POLICY "Users have full access to their own activities" ON "activities" AS PERMISSIVE FOR ALL TO "authenticated" USING ((auth.uid() = "activities"."user_id")) WITH CHECK ((auth.uid() = "activities"."user_id"));--> statement-breakpoint
CREATE POLICY "Users have full access to their own planned workouts" ON "planned_workouts" AS PERMISSIVE FOR ALL TO "authenticated" USING ((auth.uid() = "planned_workouts"."user_id")) WITH CHECK ((auth.uid() = "planned_workouts"."user_id"));--> statement-breakpoint
CREATE POLICY "Users have full access to their own sync state" ON "sync_state" AS PERMISSIVE FOR ALL TO "authenticated" USING ((auth.uid() = "sync_state"."user_id")) WITH CHECK ((auth.uid() = "sync_state"."user_id"));--> statement-breakpoint
CREATE POLICY "Users can view own activity streams" ON "activity_streams" AS PERMISSIVE FOR SELECT TO public USING (EXISTS (SELECT 1 FROM activities WHERE activities.id = "activity_streams"."activity_id" AND activities.user_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Users can insert own activity streams" ON "activity_streams" AS PERMISSIVE FOR INSERT TO public WITH CHECK (EXISTS (SELECT 1 FROM activities WHERE activities.id = "activity_streams"."activity_id" AND activities.user_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Users can update own activity streams" ON "activity_streams" AS PERMISSIVE FOR UPDATE TO public USING (EXISTS (SELECT 1 FROM activities WHERE activities.id = "activity_streams"."activity_id" AND activities.user_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Users can delete own activity streams" ON "activity_streams" AS PERMISSIVE FOR DELETE TO public USING (EXISTS (SELECT 1 FROM activities WHERE activities.id = "activity_streams"."activity_id" AND activities.user_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Users can view all event attendees" ON "event_attendees" AS PERMISSIVE FOR SELECT TO public USING (true);--> statement-breakpoint
CREATE POLICY "Users can insert their own event attendence" ON "event_attendees" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (auth.uid() = "event_attendees"."user_id");--> statement-breakpoint
CREATE POLICY "Users can update their own event attendence" ON "event_attendees" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (auth.uid() = "event_attendees"."user_id");--> statement-breakpoint
CREATE POLICY "Users can delete their own event attendence" ON "event_attendees" AS PERMISSIVE FOR DELETE TO "authenticated" USING (auth.uid() = "event_attendees"."user_id");--> statement-breakpoint
CREATE POLICY "Users can view all events" ON "events" AS PERMISSIVE FOR SELECT TO public USING (true);--> statement-breakpoint
CREATE POLICY "Users can insert their own event" ON "events" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (auth.uid() = "events"."created_by");--> statement-breakpoint
CREATE POLICY "Users can update their own events" ON "events" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (auth.uid() = "events"."created_by");--> statement-breakpoint
CREATE POLICY "Users can delete their own events" ON "events" AS PERMISSIVE FOR DELETE TO "authenticated" USING (auth.uid() = "events"."created_by");--> statement-breakpoint
CREATE POLICY "Users have full access to their own integrations" ON "saved_routes" AS PERMISSIVE FOR ALL TO "authenticated" USING ((auth.uid() = "saved_routes"."user_id")) WITH CHECK ((auth.uid() = "saved_routes"."user_id"));--> statement-breakpoint
CREATE POLICY "Users have full access to their own integrations" ON "user_integrations" AS PERMISSIVE FOR ALL TO "authenticated" USING ((auth.uid() = "user_integrations"."user_id")) WITH CHECK ((auth.uid() = "user_integrations"."user_id"));--> statement-breakpoint
CREATE POLICY "Users can view all users" ON "users" AS PERMISSIVE FOR SELECT TO public USING (true);--> statement-breakpoint
CREATE POLICY "Users can insert their own profile" ON "users" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (auth.uid() = "users"."id");--> statement-breakpoint
CREATE POLICY "Users can update their own profile" ON "users" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (auth.uid() = "users"."id");--> statement-breakpoint
CREATE POLICY "Users can delete their own profile" ON "users" AS PERMISSIVE FOR DELETE TO "authenticated" USING (auth.uid() = "users"."id");