CREATE TABLE "learning"."watch_later" (
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block_id" text NOT NULL,
	"add_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"media_ref" text NOT NULL,
	"title" text NOT NULL,
	"duration_sec" integer NOT NULL,
	"topic_version" integer NOT NULL,
	"source" text NOT NULL,
	"state" text NOT NULL,
	"prior_state" text,
	"prior_at" timestamp with time zone,
	"added_at" timestamp with time zone NOT NULL,
	"state_at" timestamp with time zone NOT NULL,
	CONSTRAINT "watch_later_pk" PRIMARY KEY("doctor_id","topic_slug","block_id"),
	CONSTRAINT "watch_later_kind_ck" CHECK ("learning"."watch_later"."kind" in ('video', 'lesson')),
	CONSTRAINT "watch_later_source_ck" CHECK ("learning"."watch_later"."source" in ('listen', 'tap')),
	CONSTRAINT "watch_later_state_ck" CHECK ("learning"."watch_later"."state" in ('waiting', 'watched', 'removed', 'undone')),
	CONSTRAINT "watch_later_prior_ck" CHECK ("learning"."watch_later"."prior_state" is null or "learning"."watch_later"."prior_state" in ('watched', 'removed', 'undone')),
	CONSTRAINT "watch_later_duration_ck" CHECK ("learning"."watch_later"."duration_sec" >= 0)
);
--> statement-breakpoint
CREATE TABLE "learning"."watch_later_spent" (
	"add_id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block_id" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"undone_at" timestamp with time zone
);
--> statement-breakpoint
CREATE UNIQUE INDEX "watch_later_add_uq" ON "learning"."watch_later" USING btree ("add_id");--> statement-breakpoint
CREATE INDEX "watch_later_waiting_idx" ON "learning"."watch_later" USING btree ("doctor_id") WHERE "learning"."watch_later"."state" = 'waiting';--> statement-breakpoint
CREATE INDEX "watch_later_spent_doctor_idx" ON "learning"."watch_later_spent" USING btree ("doctor_id");