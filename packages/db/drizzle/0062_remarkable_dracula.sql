CREATE TABLE "messaging"."deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"channel" text NOT NULL,
	"provider_id" text NOT NULL,
	"ref" text,
	"doctor_id" uuid,
	"token" text,
	"sent_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'accepted' NOT NULL,
	"final_at" timestamp with time zone,
	"reported_at" timestamp with time zone,
	CONSTRAINT "deliveries_channel_ck" CHECK ("messaging"."deliveries"."channel" in ('push', 'whatsapp'))
);
--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD COLUMN "push_receipt" text;--> statement-breakpoint
ALTER TABLE "engagement"."reminders" ADD COLUMN "whatsapp_receipt" text;--> statement-breakpoint
CREATE UNIQUE INDEX "deliveries_provider_uq" ON "messaging"."deliveries" USING btree ("channel","provider_id");--> statement-breakpoint
CREATE INDEX "deliveries_waiting_idx" ON "messaging"."deliveries" USING btree ("channel","sent_at","id") WHERE "messaging"."deliveries"."status" = 'accepted';--> statement-breakpoint
CREATE INDEX "deliveries_sent_idx" ON "messaging"."deliveries" USING btree ("sent_at");--> statement-breakpoint
CREATE INDEX "deliveries_doctor_idx" ON "messaging"."deliveries" USING btree ("doctor_id");--> statement-breakpoint
CREATE INDEX "deliveries_unreported_idx" ON "messaging"."deliveries" USING btree ("final_at") WHERE "messaging"."deliveries"."reported_at" is null and "messaging"."deliveries"."final_at" is not null;