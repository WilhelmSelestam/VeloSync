ALTER TABLE "planned_workouts" ADD COLUMN "type" text;--> statement-breakpoint
ALTER TABLE "planned_workouts" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "planned_workouts" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "planned_workouts" ADD COLUMN "user_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "planned_workouts" ADD CONSTRAINT "planned_workouts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");