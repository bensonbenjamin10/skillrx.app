CREATE TABLE "learning"."card_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"card_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"source_kind" text NOT NULL,
	"source_id" text NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "card_reports_source_kind_ck" CHECK ("learning"."card_reports"."source_kind" in ('block', 'card', 'question')),
	CONSTRAINT "card_reports_reason_ck" CHECK (char_length("learning"."card_reports"."reason") <= 500)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "card_reports_card_uq" ON "learning"."card_reports" USING btree ("doctor_id","card_id");--> statement-breakpoint
CREATE INDEX "card_reports_doctor_time_idx" ON "learning"."card_reports" USING btree ("doctor_id","created_at");