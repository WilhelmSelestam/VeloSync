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
ALTER TABLE "user_integrations" ADD COLUMN "refresh_token" text;--> statement-breakpoint
ALTER TABLE "user_integrations" ADD COLUMN "expires_at" integer;--> statement-breakpoint
ALTER TABLE "saved_routes" ADD CONSTRAINT "saved_routes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");