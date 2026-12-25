CREATE SCHEMA "updates";
--> statement-breakpoint
CREATE TABLE "updates"."articles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"origin" text NOT NULL,
	"find_id" uuid,
	"draft" jsonb,
	"draft_hash" text,
	"draft_claims" jsonb,
	"draft_reading" text,
	"draft_at" timestamp with time zone,
	"sent_back_for" text,
	"live" jsonb,
	"live_hash" text,
	"live_version" integer DEFAULT 0 NOT NULL,
	"specialties" text[] DEFAULT '{}'::text[] NOT NULL,
	"published_at" timestamp with time zone,
	"checked_at" timestamp with time zone,
	"checked_by" text,
	"reviewer_id" uuid,
	"withdrawn_at" timestamp with time zone,
	"withdrawn_for" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_origin_ck" CHECK ("updates"."articles"."origin" in ('engine', 'hand')),
	CONSTRAINT "articles_draft_ck" CHECK (("updates"."articles"."draft" is null) = ("updates"."articles"."draft_hash" is null) and ("updates"."articles"."draft" is null) = ("updates"."articles"."draft_claims" is null) and ("updates"."articles"."draft" is null) = ("updates"."articles"."draft_reading" is null)),
	CONSTRAINT "articles_reading_ck" CHECK ("updates"."articles"."draft_reading" is null or "updates"."articles"."draft_reading" in ('running', 'done', 'missing')),
	CONSTRAINT "articles_live_ck" CHECK ("updates"."articles"."live" is null or ("updates"."articles"."live_hash" is not null and "updates"."articles"."live_version" > 0 and "updates"."articles"."published_at" is not null and "updates"."articles"."checked_at" is not null and "updates"."articles"."checked_by" is not null))
);
--> statement-breakpoint
CREATE TABLE "updates"."asks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"article_id" uuid NOT NULL,
	"day" date NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "updates"."engine_days" (
	"specialty_id" text NOT NULL,
	"day" date NOT NULL,
	"state" text DEFAULT 'running' NOT NULL,
	"run_id" uuid NOT NULL,
	"claimed_at" timestamp with time zone NOT NULL,
	"found" integer DEFAULT 0 NOT NULL,
	"written" integer DEFAULT 0 NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	CONSTRAINT "engine_days_specialty_id_day_pk" PRIMARY KEY("specialty_id","day"),
	CONSTRAINT "engine_days_state_ck" CHECK ("updates"."engine_days"."state" in ('running', 'done', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "updates"."events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"article_id" uuid NOT NULL,
	"what" text NOT NULL,
	"actor_id" uuid,
	"detail" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"trace_id" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "updates"."finds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"specialty_id" text NOT NULL,
	"source_name" text NOT NULL,
	"url" text NOT NULL,
	"text_url" text,
	"title" text NOT NULL,
	"snippet" text NOT NULL,
	"published_on" date NOT NULL,
	"india" boolean DEFAULT false NOT NULL,
	"state" text DEFAULT 'new' NOT NULL,
	"why" text,
	"tries" integer DEFAULT 0 NOT NULL,
	"text" text,
	"found_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "finds_state_ck" CHECK ("updates"."finds"."state" in ('new', 'chosen', 'skipped', 'written', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "updates"."questions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"article_id" uuid NOT NULL,
	"words" text NOT NULL,
	"asked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"answer" text,
	"answered_by" text,
	"answerer_id" uuid,
	"answered_at" timestamp with time zone,
	CONSTRAINT "questions_words_ck" CHECK (char_length("updates"."questions"."words") between 5 and 300),
	CONSTRAINT "questions_answer_ck" CHECK (("updates"."questions"."answer" is null) = ("updates"."questions"."answered_at" is null) and ("updates"."questions"."answer" is null) = ("updates"."questions"."answered_by" is null))
);
--> statement-breakpoint
CREATE TABLE "updates"."saves" (
	"doctor_id" uuid NOT NULL,
	"article_id" uuid NOT NULL,
	"saved_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saves_doctor_id_article_id_pk" PRIMARY KEY("doctor_id","article_id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "articles_slug_uq" ON "updates"."articles" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "articles_published_idx" ON "updates"."articles" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "asks_doctor_day_idx" ON "updates"."asks" USING btree ("doctor_id","day");--> statement-breakpoint
CREATE INDEX "events_article_idx" ON "updates"."events" USING btree ("article_id","at");--> statement-breakpoint
CREATE UNIQUE INDEX "finds_specialty_url_uq" ON "updates"."finds" USING btree ("specialty_id","url");--> statement-breakpoint
CREATE INDEX "finds_state_idx" ON "updates"."finds" USING btree ("specialty_id","state");--> statement-breakpoint
CREATE INDEX "questions_article_idx" ON "updates"."questions" USING btree ("article_id","asked_at");--> statement-breakpoint
CREATE INDEX "questions_doctor_idx" ON "updates"."questions" USING btree ("doctor_id");