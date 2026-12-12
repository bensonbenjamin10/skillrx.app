CREATE TABLE "learning"."rx_asks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"day" date NOT NULL,
	"question" text NOT NULL,
	"topic_slug" text,
	"topic_title" text,
	"topic_version" integer,
	"anchor_block" text,
	"anchor_part" text,
	"anchor_cell" integer,
	"anchor_from" integer,
	"anchor_to" integer,
	"parent_id" uuid,
	"state" text DEFAULT 'pending' NOT NULL,
	"failure" text,
	"reading" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"reply" jsonb,
	"check_question_id" text,
	"check_block" text,
	"reported_at" timestamp with time zone,
	"report_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"answered_at" timestamp with time zone,
	CONSTRAINT "rx_asks_state_ck" CHECK ("learning"."rx_asks"."state" in ('pending', 'answer', 'notInNote', 'failed')),
	CONSTRAINT "rx_asks_question_ck" CHECK (char_length("learning"."rx_asks"."question") between 1 and 300),
	CONSTRAINT "rx_asks_report_reason_ck" CHECK (char_length("learning"."rx_asks"."report_reason") <= 500),
	CONSTRAINT "rx_asks_anchor_ck" CHECK ("learning"."rx_asks"."anchor_block" is null or "learning"."rx_asks"."topic_slug" is not null)
);
--> statement-breakpoint
CREATE TABLE "learning"."rx_openers" (
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"block_id" text NOT NULL,
	"part" text DEFAULT '' NOT NULL,
	"segment" text DEFAULT '' NOT NULL,
	"suggestions" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rx_openers_topic_slug_topic_version_block_id_part_segment_pk" PRIMARY KEY("topic_slug","topic_version","block_id","part","segment")
);
--> statement-breakpoint
CREATE INDEX "rx_asks_doctor_day_idx" ON "learning"."rx_asks" USING btree ("doctor_id","day");--> statement-breakpoint
CREATE INDEX "rx_asks_reported_idx" ON "learning"."rx_asks" USING btree ("reported_at") WHERE "learning"."rx_asks"."reported_at" is not null;