CREATE TABLE "content"."listen_recordings" (
	"key" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"voice" text NOT NULL,
	"voice_key" text NOT NULL,
	"input" jsonb NOT NULL,
	"input_chars" integer NOT NULL,
	"status" text NOT NULL,
	"priority" smallint NOT NULL,
	"attempts" smallint DEFAULT 0 NOT NULL,
	"next_try_at" timestamp with time zone NOT NULL,
	"claimed_until" timestamp with time zone,
	"lease_token" uuid,
	"last_error" text,
	"last_error_item" text,
	"object_key" text,
	"bytes" integer,
	"duration_ms" integer,
	"timings" jsonb,
	"chars_billed" integer,
	"recorded_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "listen_recordings_kind_ck" CHECK ("content"."listen_recordings"."kind" in ('section', 'question', 'phrases')),
	CONSTRAINT "listen_recordings_voice_ck" CHECK ("content"."listen_recordings"."voice" in ('standard', 'teacher')),
	CONSTRAINT "listen_recordings_status_ck" CHECK ("content"."listen_recordings"."status" in ('pending', 'recording', 'ready', 'failed')),
	CONSTRAINT "listen_recordings_ready_ck" CHECK ("content"."listen_recordings"."status" <> 'ready' or ("content"."listen_recordings"."object_key" is not null and "content"."listen_recordings"."duration_ms" is not null and "content"."listen_recordings"."timings" is not null and "content"."listen_recordings"."bytes" is not null)),
	CONSTRAINT "listen_recordings_lease_ck" CHECK ("content"."listen_recordings"."status" <> 'recording' or ("content"."listen_recordings"."claimed_until" is not null and "content"."listen_recordings"."lease_token" is not null))
);
--> statement-breakpoint
CREATE TABLE "content"."listen_scripts" (
	"version_id" uuid PRIMARY KEY NOT NULL,
	"topic_id" uuid NOT NULL,
	"rules_version" smallint NOT NULL,
	"recording_version" smallint DEFAULT 0 NOT NULL,
	"lexicon_version" smallint DEFAULT 0 NOT NULL,
	"lexicon_hash" text NOT NULL,
	"script" jsonb,
	"chars" integer DEFAULT 0 NOT NULL,
	"failed_code" text,
	"failures" smallint DEFAULT 0 NOT NULL,
	"voice_key" text,
	"keys" text[] DEFAULT '{}'::text[] NOT NULL,
	"built_at" timestamp with time zone NOT NULL,
	CONSTRAINT "listen_scripts_built_ck" CHECK ("content"."listen_scripts"."script" is not null or "content"."listen_scripts"."failed_code" is not null)
);
--> statement-breakpoint
CREATE TABLE "content"."listen_spend" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "content"."listen_spend_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"voice" text NOT NULL,
	"key" text NOT NULL,
	"chunk_key" text NOT NULL,
	"chars" integer NOT NULL,
	"at" timestamp with time zone NOT NULL,
	CONSTRAINT "listen_spend_voice_ck" CHECK ("content"."listen_spend"."voice" in ('standard', 'teacher'))
);
--> statement-breakpoint
ALTER TABLE "content"."listen_scripts" ADD CONSTRAINT "listen_scripts_version_id_topic_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "content"."topic_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content"."listen_scripts" ADD CONSTRAINT "listen_scripts_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "content"."topics"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listen_recordings_claim_idx" ON "content"."listen_recordings" USING btree ("status","next_try_at");--> statement-breakpoint
CREATE INDEX "listen_recordings_leased_idx" ON "content"."listen_recordings" USING btree ("voice") WHERE "content"."listen_recordings"."status" = 'recording';--> statement-breakpoint
CREATE INDEX "listen_scripts_topic_idx" ON "content"."listen_scripts" USING btree ("topic_id");--> statement-breakpoint
CREATE INDEX "listen_spend_voice_at_idx" ON "content"."listen_spend" USING btree ("voice","at");