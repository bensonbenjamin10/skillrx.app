CREATE TABLE "billing"."checkouts" (
	"order_id" text PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"plan" text NOT NULL,
	"amount_paise" integer NOT NULL,
	"currency" text NOT NULL,
	"provider" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"payment_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "checkouts_status_ck" CHECK ("billing"."checkouts"."status" in ('open', 'pending', 'paid', 'failed', 'refunded')),
	CONSTRAINT "checkouts_amount_ck" CHECK ("billing"."checkouts"."amount_paise" > 0)
);
--> statement-breakpoint
CREATE TABLE "billing"."payment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" text NOT NULL,
	"event_id" text NOT NULL,
	"type" text NOT NULL,
	"doctor_id" uuid,
	"ref" text,
	"outcome" text NOT NULL,
	"payload" jsonb NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "billing"."entitlements" ADD COLUMN "period_start" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "billing"."entitlements" ADD COLUMN "external_ref" text;--> statement-breakpoint
ALTER TABLE "billing"."entitlements" ADD COLUMN "will_renew" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "billing"."entitlements" ADD COLUMN "last_event_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "checkouts_doctor_idx" ON "billing"."checkouts" USING btree ("doctor_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "checkouts_payment_uq" ON "billing"."checkouts" USING btree ("payment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_events_provider_event_uq" ON "billing"."payment_events" USING btree ("provider","event_id");--> statement-breakpoint
CREATE INDEX "payment_events_ref_idx" ON "billing"."payment_events" USING btree ("ref");--> statement-breakpoint
CREATE UNIQUE INDEX "entitlements_source_ref_uq" ON "billing"."entitlements" USING btree ("source","external_ref");