ALTER TABLE "content"."topic_versions" DROP CONSTRAINT "topic_versions_signed_off_ck";--> statement-breakpoint
ALTER TABLE "identity"."doctors" ADD COLUMN "credentials" text;--> statement-breakpoint
ALTER TABLE "content"."books" ADD COLUMN "short_label" text NOT NULL;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "source_book_short_label" text NOT NULL;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "source_chapter_number" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "source_chapter_title" text NOT NULL;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD COLUMN "self_reviewed" boolean;--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD CONSTRAINT "topic_versions_topic_id_uq" UNIQUE("topic_id","id");--> statement-breakpoint
ALTER TABLE "content"."topic_versions" ADD CONSTRAINT "topic_versions_signed_off_ck" CHECK ("content"."topic_versions"."status" <> 'published' or ("content"."topic_versions"."signed_off_by" is not null and "content"."topic_versions"."reviewer_display" is not null and "content"."topic_versions"."signed_off_at" is not null and "content"."topic_versions"."self_reviewed" is not null));