CREATE TABLE "learning"."lesson_runs" (
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block_id" text NOT NULL,
	"topic_version" integer NOT NULL,
	"step_ids" jsonb NOT NULL,
	"step_id" text NOT NULL,
	"outcomes" jsonb NOT NULL,
	"finished_at" timestamp with time zone,
	"at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_runs_pk" PRIMARY KEY("doctor_id","topic_slug","block_id")
);
