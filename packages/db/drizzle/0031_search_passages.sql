CREATE TABLE "content"."search_passages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_id" uuid NOT NULL,
	"version_id" uuid NOT NULL,
	"book_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"anchor_id" text NOT NULL,
	"part" text,
	"seq" smallint NOT NULL,
	"block_type" text NOT NULL,
	"title" text NOT NULL,
	"section" text,
	"text" text NOT NULL,
	"page_from" integer,
	"page_to" integer,
	"segments" text[],
	"text_hash" text NOT NULL,
	"tsv" "tsvector" GENERATED ALWAYS AS (setweight(to_tsvector('simple'::regconfig, coalesce(section, '')), 'A') || setweight(to_tsvector('simple'::regconfig, text), 'B') || setweight(to_tsvector('english'::regconfig, coalesce(section, '') || ' ' || text), 'C')) STORED NOT NULL,
	"embedding" vector(768),
	"embed_model" text,
	"embedded_at" timestamp with time zone,
	"embed_failures" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "search_passages_kind_ck" CHECK ("content"."search_passages"."kind" in ('block', 'question')),
	CONSTRAINT "search_passages_embedded_ck" CHECK (("content"."search_passages"."embedding" is null) = ("content"."search_passages"."embed_model" is null))
);
--> statement-breakpoint
ALTER TABLE "content"."search_passages" ADD CONSTRAINT "search_passages_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "content"."topics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."search_passages" ADD CONSTRAINT "search_passages_version_id_topic_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "content"."topic_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."search_passages" ADD CONSTRAINT "search_passages_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "content"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "search_passages_version_anchor_uq" ON "content"."search_passages" USING btree ("version_id","kind","anchor_id","seq");--> statement-breakpoint
CREATE INDEX "search_passages_book_idx" ON "content"."search_passages" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "search_passages_topic_idx" ON "content"."search_passages" USING btree ("topic_id");--> statement-breakpoint
CREATE INDEX "search_passages_tsv_idx" ON "content"."search_passages" USING gin ("tsv");--> statement-breakpoint
CREATE INDEX "search_passages_unembedded_idx" ON "content"."search_passages" USING btree ("created_at") WHERE "content"."search_passages"."embedding" is null;