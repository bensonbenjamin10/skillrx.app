DROP INDEX "learning"."card_reports_card_uq";--> statement-breakpoint
ALTER TABLE "learning"."card_reports" ADD COLUMN "shown" text DEFAULT 'live' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "card_reports_card_version_uq" ON "learning"."card_reports" USING btree ("doctor_id","card_id","topic_version");--> statement-breakpoint
CREATE INDEX "card_reports_topic_idx" ON "learning"."card_reports" USING btree ("topic_slug","topic_version","source_id");--> statement-breakpoint
ALTER TABLE "learning"."card_reports" ADD CONSTRAINT "card_reports_shown_ck" CHECK ("learning"."card_reports"."shown" in ('live', 'pinned'));