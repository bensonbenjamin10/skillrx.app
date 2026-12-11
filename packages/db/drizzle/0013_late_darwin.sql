CREATE TABLE "path"."goal_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"from" jsonb NOT NULL,
	"to" jsonb NOT NULL,
	"topics_finished" integer NOT NULL,
	CONSTRAINT "goal_changes_topics_finished_ck" CHECK ("path"."goal_changes"."topics_finished" >= 0)
);
--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD COLUMN "plan_started_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "goal_changes_doctor_idx" ON "path"."goal_changes" USING btree ("doctor_id","changed_at");