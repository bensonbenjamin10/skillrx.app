CREATE TABLE "engagement"."waitlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_key" text NOT NULL,
	"phone_sealed" text NOT NULL,
	"specialty_id" text NOT NULL,
	"consent_version" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notified_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "engagement"."waitlist_counts" (
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "waitlist_counts_day_kind_key_pk" PRIMARY KEY("day","kind","key"),
	CONSTRAINT "waitlist_counts_kind_ck" CHECK ("engagement"."waitlist_counts"."kind" in ('address', 'all', 'leave')),
	CONSTRAINT "waitlist_counts_count_ck" CHECK ("engagement"."waitlist_counts"."count" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "waitlist_phone_specialty_uq" ON "engagement"."waitlist" USING btree ("phone_key","specialty_id");--> statement-breakpoint
CREATE INDEX "waitlist_specialty_idx" ON "engagement"."waitlist" USING btree ("specialty_id");--> statement-breakpoint
CREATE INDEX "waitlist_created_idx" ON "engagement"."waitlist" USING btree ("created_at");