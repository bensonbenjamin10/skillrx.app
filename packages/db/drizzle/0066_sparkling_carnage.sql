ALTER TABLE "updates"."questions" ADD COLUMN "by_rx" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "updates"."questions" ADD COLUMN "told_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "updates"."questions" ADD COLUMN "closed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "updates"."questions" ADD COLUMN "closer_id" uuid;--> statement-breakpoint
ALTER TABLE "updates"."questions" ADD CONSTRAINT "questions_closed_ck" CHECK ("updates"."questions"."closed_at" is null or "updates"."questions"."answer" is null);