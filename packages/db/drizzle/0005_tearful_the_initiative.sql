ALTER TABLE "content"."topics" DROP CONSTRAINT "topics_live_version_id_topic_versions_id_fk";
--> statement-breakpoint
ALTER TABLE "content"."topics" ADD CONSTRAINT "topics_live_version_fk" FOREIGN KEY ("id","live_version_id") REFERENCES "content"."topic_versions"("topic_id","id") ON DELETE no action ON UPDATE no action;