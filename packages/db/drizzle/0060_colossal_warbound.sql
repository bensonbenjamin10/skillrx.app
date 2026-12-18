CREATE TABLE "billing"."grant_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"action" text NOT NULL,
	"doctor_id" uuid NOT NULL,
	"admin_id" uuid NOT NULL,
	"entitlement_id" uuid NOT NULL,
	"plan" text NOT NULL,
	"period_start" timestamp with time zone NOT NULL,
	"period_end" timestamp with time zone NOT NULL,
	"reason" text NOT NULL,
	"trace_id" text NOT NULL,
	CONSTRAINT "grant_audit_action_ck" CHECK ("billing"."grant_audit"."action" in ('grant', 'revoke'))
);
--> statement-breakpoint
CREATE INDEX "grant_audit_doctor_idx" ON "billing"."grant_audit" USING btree ("doctor_id","at");