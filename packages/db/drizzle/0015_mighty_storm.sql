ALTER TABLE "learning"."cards" ADD COLUMN "correct_option" text;--> statement-breakpoint
ALTER TABLE "learning"."cards" ADD COLUMN "option_keys" jsonb;--> statement-breakpoint
ALTER TABLE "learning"."cards" ADD COLUMN "picked_text" jsonb;--> statement-breakpoint
ALTER TABLE "learning"."cards" ADD COLUMN "suspended_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "learning"."cards" ADD COLUMN "retired_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "learning"."recall_answers" ADD COLUMN "rated_on" date;--> statement-breakpoint
CREATE INDEX "recall_answers_card_day_idx" ON "learning"."recall_answers" USING btree ("card_id","rated_on");--> statement-breakpoint
ALTER TABLE "learning"."cards" ADD CONSTRAINT "cards_correct_option_ck" CHECK ("learning"."cards"."correct_option" in ('A', 'B', 'C', 'D', 'E'));