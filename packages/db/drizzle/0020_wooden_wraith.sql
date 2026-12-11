CREATE SCHEMA "engagement";
--> statement-breakpoint
CREATE TABLE "engagement"."reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"reading_day" date NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"claimed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'claimed' NOT NULL,
	"code" text,
	"push_outcome" text,
	"whatsapp_outcome" text,
	"settled_at" timestamp with time zone,
	CONSTRAINT "reminders_status_ck" CHECK ("engagement"."reminders"."status" in ('claimed', 'sent', 'failed', 'skipped'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "reminders_doctor_day_uq" ON "engagement"."reminders" USING btree ("doctor_id","reading_day");--> statement-breakpoint
CREATE INDEX "reminders_day_idx" ON "engagement"."reminders" USING btree ("reading_day");--> statement-breakpoint
CREATE INDEX "profiles_reminder_idx" ON "path"."profiles" USING btree ("timezone","reminder_time");