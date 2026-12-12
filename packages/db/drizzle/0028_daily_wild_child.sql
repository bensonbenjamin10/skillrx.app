ALTER TABLE "content"."media" DROP CONSTRAINT "media_lesson_ck";--> statement-breakpoint
ALTER TABLE "content"."media" DROP CONSTRAINT "media_kind_ck";--> statement-breakpoint
ALTER TABLE "content"."media" ADD CONSTRAINT "media_kind_ck" CHECK ("content"."media"."kind" in ('image', 'video'));