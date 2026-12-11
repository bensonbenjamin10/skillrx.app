CREATE TABLE "learning"."card_angles" (
	"card_id" uuid NOT NULL,
	"topic_version" integer NOT NULL,
	"doctor_id" uuid NOT NULL,
	"stem" text NOT NULL,
	"page" text,
	"model" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "card_angles_card_id_topic_version_pk" PRIMARY KEY("card_id","topic_version")
);
--> statement-breakpoint
CREATE TABLE "learning"."recall_checks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"card_id" uuid NOT NULL,
	"session_id" uuid NOT NULL,
	"answer" text NOT NULL,
	"angle" boolean DEFAULT false NOT NULL,
	"verdict" text,
	"suggested" text,
	"line" text,
	"why_slips" text,
	"failure" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recall_checks_verdict_ck" CHECK ("learning"."recall_checks"."verdict" in ('right', 'close', 'notYet')),
	CONSTRAINT "recall_checks_suggested_ck" CHECK ("learning"."recall_checks"."suggested" in ('forgot', 'hard', 'gotIt')),
	CONSTRAINT "recall_checks_answer_ck" CHECK (char_length("learning"."recall_checks"."answer") between 1 and 300)
);
--> statement-breakpoint
CREATE TABLE "learning"."recall_session_notes" (
	"session_id" uuid NOT NULL,
	"slips" integer NOT NULL,
	"doctor_id" uuid NOT NULL,
	"line" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recall_session_notes_session_id_slips_pk" PRIMARY KEY("session_id","slips")
);
--> statement-breakpoint
CREATE INDEX "recall_checks_card_idx" ON "learning"."recall_checks" USING btree ("card_id","created_at");--> statement-breakpoint
CREATE INDEX "recall_checks_doctor_time_idx" ON "learning"."recall_checks" USING btree ("doctor_id","created_at");--> statement-breakpoint
CREATE INDEX "recall_checks_session_idx" ON "learning"."recall_checks" USING btree ("session_id");