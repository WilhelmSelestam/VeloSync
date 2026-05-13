CREATE TABLE "planned_workouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"provider_activity_id" text NOT NULL UNIQUE,
	"start_date_local" text NOT NULL
);
