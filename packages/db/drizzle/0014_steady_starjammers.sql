CREATE TABLE "learning"."cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"source_kind" text NOT NULL,
	"source_id" text NOT NULL,
	"priority" integer NOT NULL,
	"front" jsonb NOT NULL,
	"back" jsonb NOT NULL,
	"picked" text,
	"sure" boolean,
	"step" integer DEFAULT 0 NOT NULL,
	"due_on" date NOT NULL,
	"reviews" integer DEFAULT 0 NOT NULL,
	"last_rating" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cards_source_kind_ck" CHECK ("learning"."cards"."source_kind" in ('block', 'card', 'question')),
	CONSTRAINT "cards_priority_ck" CHECK ("learning"."cards"."priority" between 0 and 3),
	CONSTRAINT "cards_step_ck" CHECK ("learning"."cards"."step" between 0 and 4),
	CONSTRAINT "cards_picked_ck" CHECK ("learning"."cards"."picked" in ('A', 'B', 'C', 'D', 'E')),
	CONSTRAINT "cards_last_rating_ck" CHECK ("learning"."cards"."last_rating" in ('forgot', 'hard', 'gotIt'))
);
--> statement-breakpoint
CREATE TABLE "learning"."recall_answers" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"session_id" uuid NOT NULL,
	"card_id" uuid NOT NULL,
	"rating" text NOT NULL,
	"channel" text NOT NULL,
	"due_on" date NOT NULL,
	"again" boolean NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recall_answers_rating_ck" CHECK ("learning"."recall_answers"."rating" in ('forgot', 'hard', 'gotIt')),
	CONSTRAINT "recall_answers_channel_ck" CHECK ("learning"."recall_answers"."channel" in ('app', 'whatsapp'))
);
--> statement-breakpoint
CREATE TABLE "learning"."recall_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"queue" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "cards_source_uq" ON "learning"."cards" USING btree ("doctor_id","topic_slug","source_kind","source_id");--> statement-breakpoint
CREATE INDEX "cards_due_idx" ON "learning"."cards" USING btree ("doctor_id","due_on");--> statement-breakpoint
CREATE INDEX "recall_answers_session_idx" ON "learning"."recall_answers" USING btree ("session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "recall_sessions_day_uq" ON "learning"."recall_sessions" USING btree ("doctor_id","local_date");