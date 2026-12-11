CREATE SCHEMA "billing";
--> statement-breakpoint
CREATE TABLE "billing"."entitlements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"plan" text NOT NULL,
	"status" text NOT NULL,
	"period_end" timestamp with time zone NOT NULL,
	"source" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entitlements_status_ck" CHECK ("billing"."entitlements"."status" in ('active', 'cancelled', 'expired', 'refunded')),
	CONSTRAINT "entitlements_source_ck" CHECK ("billing"."entitlements"."source" in ('store', 'web', 'grant'))
);
--> statement-breakpoint
CREATE TABLE "billing"."meter_beats" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"day_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block_id" text NOT NULL,
	"claimed_seconds" integer NOT NULL,
	"counted_seconds" integer NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meter_beats_seconds_ck" CHECK ("billing"."meter_beats"."counted_seconds" >= 0 and "billing"."meter_beats"."counted_seconds" <= "billing"."meter_beats"."claimed_seconds")
);
--> statement-breakpoint
CREATE TABLE "billing"."meter_credits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"day_id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"source" text NOT NULL,
	"seconds" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meter_credits_source_ck" CHECK ("billing"."meter_credits"."source" in ('free_daily')),
	CONSTRAINT "meter_credits_seconds_ck" CHECK ("billing"."meter_credits"."seconds" >= 0)
);
--> statement-breakpoint
CREATE TABLE "billing"."meter_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"timezone" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"used_seconds" integer DEFAULT 0 NOT NULL,
	"last_beat_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meter_days_window_ck" CHECK ("billing"."meter_days"."ends_at" > "billing"."meter_days"."starts_at"),
	CONSTRAINT "meter_days_used_ck" CHECK ("billing"."meter_days"."used_seconds" >= 0)
);
--> statement-breakpoint
CREATE TABLE "billing"."meter_stops" (
	"day_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"doctor_id" uuid NOT NULL,
	"block_id" text NOT NULL,
	"block_index" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meter_stops_pk" PRIMARY KEY("day_id","topic_slug")
);
--> statement-breakpoint
ALTER TABLE "billing"."meter_beats" ADD CONSTRAINT "meter_beats_day_id_meter_days_id_fk" FOREIGN KEY ("day_id") REFERENCES "billing"."meter_days"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing"."meter_credits" ADD CONSTRAINT "meter_credits_day_id_meter_days_id_fk" FOREIGN KEY ("day_id") REFERENCES "billing"."meter_days"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing"."meter_stops" ADD CONSTRAINT "meter_stops_day_id_meter_days_id_fk" FOREIGN KEY ("day_id") REFERENCES "billing"."meter_days"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "entitlements_doctor_idx" ON "billing"."entitlements" USING btree ("doctor_id","period_end");--> statement-breakpoint
CREATE INDEX "meter_beats_day_idx" ON "billing"."meter_beats" USING btree ("day_id");--> statement-breakpoint
CREATE UNIQUE INDEX "meter_credits_free_daily_uq" ON "billing"."meter_credits" USING btree ("day_id") WHERE "billing"."meter_credits"."source" = 'free_daily';--> statement-breakpoint
CREATE INDEX "meter_credits_day_idx" ON "billing"."meter_credits" USING btree ("day_id");--> statement-breakpoint
CREATE UNIQUE INDEX "meter_days_doctor_start_uq" ON "billing"."meter_days" USING btree ("doctor_id","starts_at");--> statement-breakpoint
CREATE INDEX "meter_days_doctor_end_idx" ON "billing"."meter_days" USING btree ("doctor_id","ends_at");