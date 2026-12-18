ALTER TABLE "engagement"."nudge_settings" ADD COLUMN "reminder_off_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "engagement"."nudge_settings" ADD COLUMN "comeback_off_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "engagement"."nudge_settings" ADD COLUMN "wins_off_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "engagement"."nudge_settings" ADD COLUMN "whatsapp_stopped_at" timestamp with time zone;