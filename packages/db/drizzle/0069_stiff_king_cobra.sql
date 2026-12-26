CREATE TABLE "updates"."catch_ups" (
	"specialty_id" text PRIMARY KEY NOT NULL,
	"day" date NOT NULL,
	"state" text DEFAULT 'running' NOT NULL,
	"run_id" uuid NOT NULL,
	"claimed_at" timestamp with time zone NOT NULL,
	"pauses" integer DEFAULT 0 NOT NULL,
	"written" integer DEFAULT 0 NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	CONSTRAINT "catch_ups_state_ck" CHECK ("updates"."catch_ups"."state" in ('running', 'done', 'failed'))
);
--> statement-breakpoint
ALTER TABLE "updates"."finds" DROP CONSTRAINT "finds_state_ck";--> statement-breakpoint
ALTER TABLE "updates"."finds" ADD COLUMN "caught_up" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "updates"."finds" ADD CONSTRAINT "finds_state_ck" CHECK ("updates"."finds"."state" in ('new', 'planned', 'chosen', 'skipped', 'written', 'failed'));