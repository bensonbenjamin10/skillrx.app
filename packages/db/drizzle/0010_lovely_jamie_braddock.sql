CREATE SCHEMA "messaging";
--> statement-breakpoint
CREATE TABLE "learning"."completions" (
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"reading_seconds" integer,
	"completed_at" timestamp with time zone NOT NULL,
	CONSTRAINT "completions_pk" PRIMARY KEY("doctor_id","topic_slug"),
	CONSTRAINT "completions_reading_seconds_ck" CHECK ("learning"."completions"."reading_seconds" is null or "learning"."completions"."reading_seconds" between 0 and 14400)
);
--> statement-breakpoint
CREATE TABLE "messaging"."push_devices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"platform" text NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "push_devices_platform_ck" CHECK ("messaging"."push_devices"."platform" in ('ios', 'android'))
);
--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD COLUMN "reminder_time" text;--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD COLUMN "timezone" text;--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD COLUMN "reminder_push" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD COLUMN "reminder_whatsapp" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "push_devices_token_uq" ON "messaging"."push_devices" USING btree ("token");--> statement-breakpoint
CREATE INDEX "push_devices_doctor_idx" ON "messaging"."push_devices" USING btree ("doctor_id");--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD CONSTRAINT "profiles_reminder_time_ck" CHECK ("path"."profiles"."reminder_time" is null or "path"."profiles"."reminder_time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');--> statement-breakpoint
ALTER TABLE "path"."profiles" ADD CONSTRAINT "profiles_reminder_has_zone_ck" CHECK ("path"."profiles"."reminder_time" is null or "path"."profiles"."timezone" is not null);