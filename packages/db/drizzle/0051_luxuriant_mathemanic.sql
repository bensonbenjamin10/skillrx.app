CREATE TABLE "learning"."ink_changes" (
	"id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer,
	"body_hash" text,
	"frame" jsonb,
	"outcome" jsonb,
	"applied" boolean NOT NULL,
	"step" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ink_changes_doctor_id_id_pk" PRIMARY KEY("doctor_id","id"),
	CONSTRAINT "ink_changes_step_ck" CHECK ("learning"."ink_changes"."step" >= 1)
);
--> statement-breakpoint
CREATE TABLE "learning"."ink_items" (
	"doctor_id" uuid NOT NULL,
	"change_id" uuid NOT NULL,
	"target_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"topic_slug" text NOT NULL,
	"version" integer,
	"print" text,
	CONSTRAINT "ink_items_doctor_id_change_id_target_id_kind_pk" PRIMARY KEY("doctor_id","change_id","target_id","kind"),
	CONSTRAINT "ink_items_kind_ck" CHECK ("learning"."ink_items"."kind" in ('erase', 'hide', 'keep')),
	CONSTRAINT "ink_items_keep_ck" CHECK (("learning"."ink_items"."kind" = 'keep') = ("learning"."ink_items"."version" is not null and "learning"."ink_items"."print" is not null))
);
--> statement-breakpoint
CREATE TABLE "learning"."ink_revs" (
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"rev" integer NOT NULL,
	CONSTRAINT "ink_revs_doctor_id_topic_slug_pk" PRIMARY KEY("doctor_id","topic_slug")
);
--> statement-breakpoint
CREATE TABLE "learning"."ink_strokes" (
	"id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block" text NOT NULL,
	"section" text NOT NULL,
	"after" text,
	"topic_version" integer NOT NULL,
	"block_print" text NOT NULL,
	"tool" text NOT NULL,
	"colour" text NOT NULL,
	"size" integer NOT NULL,
	"space" text NOT NULL,
	"points" "bytea",
	"point_count" integer NOT NULL,
	"change_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ink_strokes_doctor_id_id_pk" PRIMARY KEY("doctor_id","id"),
	CONSTRAINT "ink_strokes_tool_ck" CHECK ("learning"."ink_strokes"."tool" in ('pen', 'highlighter')),
	CONSTRAINT "ink_strokes_space_ck" CHECK ("learning"."ink_strokes"."space" in ('px', 'box')),
	CONSTRAINT "ink_strokes_count_ck" CHECK ("learning"."ink_strokes"."point_count" between 1 and 2000)
);
--> statement-breakpoint
CREATE INDEX "ink_changes_note_idx" ON "learning"."ink_changes" USING btree ("doctor_id","topic_slug");--> statement-breakpoint
CREATE INDEX "ink_items_note_idx" ON "learning"."ink_items" USING btree ("doctor_id","topic_slug","target_id");--> statement-breakpoint
CREATE INDEX "ink_strokes_note_idx" ON "learning"."ink_strokes" USING btree ("doctor_id","topic_slug");