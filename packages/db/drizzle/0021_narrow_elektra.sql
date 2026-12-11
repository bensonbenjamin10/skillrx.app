ALTER TABLE "engagement"."reminders" DROP CONSTRAINT "reminders_status_ck";--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD COLUMN "reminder_set_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD CONSTRAINT "reminders_status_ck" CHECK ("engagement"."reminders"."status" in ('claimed', 'sending', 'sent', 'failed', 'skipped'));