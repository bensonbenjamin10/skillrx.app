CREATE SCHEMA "path";
--> statement-breakpoint
CREATE TABLE "path"."profiles" (
	"doctor_id" uuid PRIMARY KEY NOT NULL,
	"segment" text,
	"residency_year" smallint,
	"specialty_id" text,
	"exam_id" text,
	"target_date" date,
	"target_date_set_by" text,
	"daily_minutes" smallint,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_residency_year_ck" CHECK ("path"."profiles"."residency_year" is null or "path"."profiles"."residency_year" between 1 and 3),
	CONSTRAINT "profiles_daily_minutes_ck" CHECK ("path"."profiles"."daily_minutes" is null or "path"."profiles"."daily_minutes" in (15, 30, 45, 60)),
	CONSTRAINT "profiles_target_date_set_by_ck" CHECK ("path"."profiles"."target_date_set_by" is null or "path"."profiles"."target_date_set_by" in ('calendar', 'doctor'))
);
