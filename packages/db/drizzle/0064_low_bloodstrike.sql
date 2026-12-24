CREATE TABLE "learning"."note_reports" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"kind" text NOT NULL,
	"target_id" text NOT NULL,
	"what" text NOT NULL,
	"words" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "note_reports_kind_ck" CHECK ("learning"."note_reports"."kind" in ('question', 'block')),
	CONSTRAINT "note_reports_what_ck" CHECK ("learning"."note_reports"."what" in ('answer', 'fact', 'picture', 'outdated', 'other')),
	CONSTRAINT "note_reports_words_ck" CHECK (char_length("learning"."note_reports"."words") between 1 and 500)
);
--> statement-breakpoint
ALTER TABLE "learning"."attempts" ADD COLUMN "residency_year" integer;--> statement-breakpoint
CREATE UNIQUE INDEX "note_reports_question_uq" ON "learning"."note_reports" USING btree ("doctor_id","topic_slug","target_id","topic_version") WHERE "learning"."note_reports"."kind" = 'question';--> statement-breakpoint
CREATE INDEX "note_reports_doctor_time_idx" ON "learning"."note_reports" USING btree ("doctor_id","created_at");--> statement-breakpoint
CREATE INDEX "note_reports_topic_idx" ON "learning"."note_reports" USING btree ("topic_slug","topic_version","target_id");--> statement-breakpoint
CREATE INDEX "attempts_others_idx" ON "learning"."attempts" USING btree ("topic_slug","question_id") WHERE "learning"."attempts"."counted";--> statement-breakpoint
ALTER TABLE "learning"."attempts" ADD CONSTRAINT "attempts_residency_year_ck" CHECK ("learning"."attempts"."residency_year" between 1 and 3);