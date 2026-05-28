ALTER TABLE "user_integrations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "user_integrations" DROP CONSTRAINT "user_integrations_user_id_key";--> statement-breakpoint
ALTER TABLE "user_integrations" DROP CONSTRAINT "user_integrations_provider_name_key";--> statement-breakpoint
ALTER TABLE "user_integrations" ADD CONSTRAINT "user_provider_unique" UNIQUE("user_id","provider_name");--> statement-breakpoint
CREATE POLICY "Users can access their own integrations" ON "user_integrations" AS PERMISSIVE FOR ALL TO "authenticated" USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));