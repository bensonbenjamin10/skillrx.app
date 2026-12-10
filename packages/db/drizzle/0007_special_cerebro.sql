DROP INDEX "learning"."attempts_counted_uq";--> statement-breakpoint
ALTER TABLE "learning"."attempts" ADD COLUMN "correct_option" text;--> statement-breakpoint
CREATE UNIQUE INDEX "attempts_counted_question_uq" ON "learning"."attempts" USING btree ("doctor_id","topic_slug","question_id","phase") WHERE "learning"."attempts"."counted";--> statement-breakpoint
ALTER TABLE "learning"."attempts" ADD CONSTRAINT "attempts_correct_option_ck" CHECK ("learning"."attempts"."correct_option" in ('A', 'B', 'C', 'D', 'E'));