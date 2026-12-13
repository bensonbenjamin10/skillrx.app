CREATE TABLE "content"."book_parts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"book_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"title" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "book_parts_book_number_uq" UNIQUE("book_id","number"),
	CONSTRAINT "book_parts_id_book_uq" UNIQUE("id","book_id"),
	CONSTRAINT "book_parts_number_ck" CHECK ("content"."book_parts"."number" >= 1)
);
--> statement-breakpoint
CREATE TABLE "content"."book_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"part_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"title" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "book_sections_part_number_uq" UNIQUE("part_id","number"),
	CONSTRAINT "book_sections_id_part_uq" UNIQUE("id","part_id"),
	CONSTRAINT "book_sections_number_ck" CHECK ("content"."book_sections"."number" >= 1)
);
--> statement-breakpoint
ALTER TABLE "content"."chapters" ADD COLUMN "part_id" uuid;--> statement-breakpoint
ALTER TABLE "content"."chapters" ADD COLUMN "section_id" uuid;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "meta" jsonb;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "outline" jsonb;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "checks" integer;--> statement-breakpoint
ALTER TABLE "content"."book_parts" ADD CONSTRAINT "book_parts_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "content"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."book_sections" ADD CONSTRAINT "book_sections_part_id_book_parts_id_fk" FOREIGN KEY ("part_id") REFERENCES "content"."book_parts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."chapters" ADD CONSTRAINT "chapters_part_fk" FOREIGN KEY ("part_id","book_id") REFERENCES "content"."book_parts"("id","book_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."chapters" ADD CONSTRAINT "chapters_section_fk" FOREIGN KEY ("section_id","part_id") REFERENCES "content"."book_sections"("id","part_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chapters_part_idx" ON "content"."chapters" USING btree ("part_id","number");--> statement-breakpoint
ALTER TABLE "content"."chapters" ADD CONSTRAINT "chapters_section_part_ck" CHECK ("content"."chapters"."section_id" is null or "content"."chapters"."part_id" is not null);