CREATE SCHEMA "content";
--> statement-breakpoint
CREATE TABLE "content"."audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"actor_id" uuid NOT NULL,
	"action" text NOT NULL,
	"target" text NOT NULL,
	"version" integer,
	"detail" jsonb NOT NULL,
	"trace_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content"."books" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"edition" text NOT NULL,
	"specialty_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "books_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "content"."chapters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"book_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"title" text NOT NULL,
	"page_from" integer NOT NULL,
	"page_to" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapters_book_number_uq" UNIQUE("book_id","number"),
	CONSTRAINT "chapters_pages_ck" CHECK ("content"."chapters"."page_from" >= 1 and ("content"."chapters"."page_to" is null or "content"."chapters"."page_to" >= "content"."chapters"."page_from"))
);
--> statement-breakpoint
CREATE TABLE "content"."topic_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"status" text NOT NULL,
	"schema_version" smallint NOT NULL,
	"document" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"source_book_slug" text NOT NULL,
	"source_book_title" text NOT NULL,
	"source_edition" text NOT NULL,
	"source_page_from" integer NOT NULL,
	"source_page_to" integer,
	"drafting_model" text NOT NULL,
	"drafted_at" timestamp with time zone NOT NULL,
	"review_model" text,
	"edited_by" uuid NOT NULL,
	"signed_off_by" uuid,
	"reviewer_display" text,
	"sign_off_note" text,
	"signed_off_at" timestamp with time zone,
	"withdrawn_at" timestamp with time zone,
	"withdraw_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "topic_versions_topic_version_uq" UNIQUE("topic_id","version"),
	CONSTRAINT "topic_versions_status_ck" CHECK ("content"."topic_versions"."status" in ('draft', 'published', 'discarded')),
	CONSTRAINT "topic_versions_signed_off_ck" CHECK ("content"."topic_versions"."status" <> 'published' or ("content"."topic_versions"."signed_off_by" is not null and "content"."topic_versions"."reviewer_display" is not null and "content"."topic_versions"."signed_off_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "content"."topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"chapter_id" uuid NOT NULL,
	"sort_order" integer NOT NULL,
	"live_version_id" uuid,
	"withdrawn_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "topics_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "content"."chapters" ADD CONSTRAINT "chapters_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "content"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD CONSTRAINT "topic_versions_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "content"."topics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."topics" ADD CONSTRAINT "topics_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "content"."chapters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."topics" ADD CONSTRAINT "topics_live_version_id_topic_versions_id_fk" FOREIGN KEY ("live_version_id") REFERENCES "content"."topic_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_at_idx" ON "content"."audit" USING btree ("at");--> statement-breakpoint
CREATE INDEX "audit_target_idx" ON "content"."audit" USING btree ("target","at");--> statement-breakpoint
CREATE UNIQUE INDEX "topic_versions_one_draft_uq" ON "content"."topic_versions" USING btree ("topic_id") WHERE "content"."topic_versions"."status" = 'draft';--> statement-breakpoint
CREATE INDEX "topics_chapter_idx" ON "content"."topics" USING btree ("chapter_id","sort_order");