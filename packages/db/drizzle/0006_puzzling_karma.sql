CREATE SCHEMA "learning";
--> statement-breakpoint
CREATE TABLE "learning"."attempts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"question_id" text NOT NULL,
	"phase" text NOT NULL,
	"chosen" text NOT NULL,
	"confidence" text NOT NULL,
	"correct" boolean NOT NULL,
	"counted" boolean NOT NULL,
	"answered_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attempts_phase_ck" CHECK ("learning"."attempts"."phase" in ('warmup', 'note')),
	CONSTRAINT "attempts_confidence_ck" CHECK ("learning"."attempts"."confidence" in ('sure', 'guess')),
	CONSTRAINT "attempts_chosen_ck" CHECK ("learning"."attempts"."chosen" in ('A', 'B', 'C', 'D', 'E'))
);
--> statement-breakpoint
CREATE TABLE "learning"."positions" (
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block_id" text NOT NULL,
	"topic_version" integer NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "positions_pk" PRIMARY KEY("doctor_id","topic_slug")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "attempts_counted_uq" ON "learning"."attempts" USING btree ("doctor_id","topic_slug","topic_version","question_id","phase") WHERE "learning"."attempts"."counted";--> statement-breakpoint
CREATE INDEX "attempts_doctor_topic_idx" ON "learning"."attempts" USING btree ("doctor_id","topic_slug","answered_at");