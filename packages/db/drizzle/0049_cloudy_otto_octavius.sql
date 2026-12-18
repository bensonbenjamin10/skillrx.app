ALTER TABLE "learning"."card_reports" DROP CONSTRAINT "card_reports_source_kind_ck";--> statement-breakpoint
ALTER TABLE "learning"."cards" DROP CONSTRAINT "cards_source_kind_ck";--> statement-breakpoint
ALTER TABLE "content"."concept_questions" ADD COLUMN "correct" text;--> statement-breakpoint
CREATE UNIQUE INDEX "cards_concept_uq" ON "learning"."cards" USING btree ("doctor_id","source_id") WHERE "learning"."cards"."source_kind" = 'concept';--> statement-breakpoint
ALTER TABLE "learning"."card_reports" ADD CONSTRAINT "card_reports_source_kind_ck" CHECK ("learning"."card_reports"."source_kind" in ('block', 'card', 'question', 'concept'));--> statement-breakpoint
ALTER TABLE "learning"."cards" ADD CONSTRAINT "cards_source_kind_ck" CHECK ("learning"."cards"."source_kind" in ('block', 'card', 'question', 'concept'));