CREATE TABLE "engagement"."nudge_settings" (
	"doctor_id" uuid PRIMARY KEY NOT NULL,
	"paused_until" timestamp with time zone,
	"comeback" boolean DEFAULT true NOT NULL,
	"wins" boolean DEFAULT true NOT NULL,
	"last_open_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD COLUMN "kind" text DEFAULT 'reminder' NOT NULL;--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD COLUMN "opened_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD COLUMN "studied_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "recall_answers_doctor_at_idx" ON "learning"."recall_answers" USING btree ("doctor_id","answered_at");--> statement-breakpoint
CREATE INDEX "reminders_settled_idx" ON "engagement"."reminders" USING btree ("settled_at");--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD CONSTRAINT "reminders_kind_ck" CHECK ("engagement"."reminders"."kind" in ('reminder', 'comeback', 'win'));