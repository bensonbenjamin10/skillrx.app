CREATE TABLE "learning"."highlight_batches" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text,
	"body_hash" text,
	"outcome" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"undone_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "learning"."highlights" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"batch_id" uuid NOT NULL,
	"n" integer NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"block" text NOT NULL,
	"part" text,
	"cell" integer,
	"range_start" integer,
	"range_end" integer,
	"print" text,
	"origin" text NOT NULL,
	"ask_id" uuid,
	"label" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "highlights_origin_ck" CHECK ("learning"."highlights"."origin" in ('doctor', 'rx')),
	CONSTRAINT "highlights_ask_ck" CHECK (("learning"."highlights"."origin" = 'rx') = ("learning"."highlights"."ask_id" is not null)),
	CONSTRAINT "highlights_label_ck" CHECK ("learning"."highlights"."label" is null or ("learning"."highlights"."origin" = 'rx' and char_length("learning"."highlights"."label") between 1 and 200)),
	CONSTRAINT "highlights_range_ck" CHECK (("learning"."highlights"."range_start" is null and "learning"."highlights"."range_end" is null and "learning"."highlights"."print" is null) or ("learning"."highlights"."range_start" >= 0 and "learning"."highlights"."range_start" < "learning"."highlights"."range_end" and "learning"."highlights"."print" is not null))
);
--> statement-breakpoint
CREATE INDEX "highlight_batches_doctor_idx" ON "learning"."highlight_batches" USING btree ("doctor_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "highlights_place_uq" ON "learning"."highlights" USING btree ("doctor_id","topic_slug","block",coalesce("part", ''),coalesce("cell", -1),coalesce("range_start", -1),coalesce("range_end", -1));--> statement-breakpoint
CREATE UNIQUE INDEX "highlights_batch_n_uq" ON "learning"."highlights" USING btree ("batch_id","n");