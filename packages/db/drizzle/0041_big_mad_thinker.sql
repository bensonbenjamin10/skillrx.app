CREATE TABLE "path"."plan_settings" (
	"doctor_id" uuid PRIMARY KEY NOT NULL,
	"days" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"firsts" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"daily_history" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"previous" jsonb,
	"version" integer DEFAULT 0 NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plan_settings_version_ck" CHECK ("path"."plan_settings"."version" >= 0)
);
