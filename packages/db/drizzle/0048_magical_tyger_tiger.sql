CREATE TABLE "content"."concept_homes" (
	"slug" text PRIMARY KEY NOT NULL,
	"topic_id" uuid NOT NULL,
	"version_id" uuid NOT NULL,
	"book_id" uuid NOT NULL,
	"block_id" text NOT NULL,
	"section" text,
	"name" text NOT NULL,
	"definition" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content"."concept_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic_id" uuid NOT NULL,
	"version_id" uuid NOT NULL,
	"book_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"block_id" text NOT NULL,
	"part" text,
	"section_id" text NOT NULL,
	"section" text,
	"line" text NOT NULL,
	"seq" smallint NOT NULL,
	"segments" text[],
	"topic_segments" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content"."concept_questions" (
	"topic_id" uuid NOT NULL,
	"version_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"question_id" text NOT NULL,
	CONSTRAINT "concept_questions_topic_id_slug_question_id_pk" PRIMARY KEY("topic_id","slug","question_id")
);
--> statement-breakpoint
ALTER TABLE "content"."concept_homes" ADD CONSTRAINT "concept_homes_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "content"."topics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_homes" ADD CONSTRAINT "concept_homes_version_id_topic_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "content"."topic_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_homes" ADD CONSTRAINT "concept_homes_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "content"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_links" ADD CONSTRAINT "concept_links_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "content"."topics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_links" ADD CONSTRAINT "concept_links_version_id_topic_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "content"."topic_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_links" ADD CONSTRAINT "concept_links_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "content"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_questions" ADD CONSTRAINT "concept_questions_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "content"."topics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."concept_questions" ADD CONSTRAINT "concept_questions_version_id_topic_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "content"."topic_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "concept_homes_topic_idx" ON "content"."concept_homes" USING btree ("topic_id");--> statement-breakpoint
CREATE INDEX "concept_links_slug_idx" ON "content"."concept_links" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "concept_links_topic_idx" ON "content"."concept_links" USING btree ("topic_id");--> statement-breakpoint
CREATE INDEX "concept_questions_slug_idx" ON "content"."concept_questions" USING btree ("slug");