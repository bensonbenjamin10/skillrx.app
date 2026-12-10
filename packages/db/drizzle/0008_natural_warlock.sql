CREATE SCHEMA "ops";
--> statement-breakpoint
CREATE TABLE "ops"."mcp_authorizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" text NOT NULL,
	"redirect_uri" text NOT NULL,
	"code_challenge" text NOT NULL,
	"state" text,
	"resource" text,
	"expires_at" timestamp with time zone NOT NULL,
	"doctor_id" uuid,
	"decision" text,
	"decided_at" timestamp with time zone,
	"code_hash" text,
	"code_expires_at" timestamp with time zone,
	"code_used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mcp_authorizations_decision_chk" CHECK ("ops"."mcp_authorizations"."decision" is null or "ops"."mcp_authorizations"."decision" in ('allowed', 'denied'))
);
--> statement-breakpoint
CREATE TABLE "ops"."mcp_clients" (
	"id" text PRIMARY KEY NOT NULL,
	"client_name" text NOT NULL,
	"redirect_uris" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ops"."mcp_confirmations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token_hash" text NOT NULL,
	"doctor_id" uuid NOT NULL,
	"grant_id" uuid,
	"tool" text NOT NULL,
	"tier" text NOT NULL,
	"steps" jsonb NOT NULL,
	"summary" jsonb NOT NULL,
	"typed_code_hash" text,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"outcome" text,
	"result" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mcp_confirmations_tier_chk" CHECK ("ops"."mcp_confirmations"."tier" in ('draft', 'live', 'irreversible')),
	CONSTRAINT "mcp_confirmations_outcome_chk" CHECK ("ops"."mcp_confirmations"."outcome" is null or "ops"."mcp_confirmations"."outcome" in ('committed', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "ops"."mcp_grants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"client_id" text NOT NULL,
	"access_hash" text NOT NULL,
	"access_expires_at" timestamp with time zone NOT NULL,
	"refresh_hash" text NOT NULL,
	"refresh_expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ops"."mcp_tool_calls" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ops"."mcp_tool_calls_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"doctor_id" uuid NOT NULL,
	"grant_id" uuid,
	"client_name" text NOT NULL,
	"tool" text NOT NULL,
	"tier" text NOT NULL,
	"phase" text NOT NULL,
	"outcome" text NOT NULL,
	"args_hash" text NOT NULL,
	"error_code" text,
	"duration_ms" integer NOT NULL,
	"trace_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mcp_tool_calls_phase_chk" CHECK ("ops"."mcp_tool_calls"."phase" in ('read', 'preview', 'commit')),
	CONSTRAINT "mcp_tool_calls_outcome_chk" CHECK ("ops"."mcp_tool_calls"."outcome" in ('ok', 'refused', 'failed'))
);
--> statement-breakpoint
ALTER TABLE "ops"."mcp_authorizations" ADD CONSTRAINT "mcp_authorizations_client_id_mcp_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "ops"."mcp_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."mcp_confirmations" ADD CONSTRAINT "mcp_confirmations_grant_id_mcp_grants_id_fk" FOREIGN KEY ("grant_id") REFERENCES "ops"."mcp_grants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."mcp_grants" ADD CONSTRAINT "mcp_grants_client_id_mcp_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "ops"."mcp_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ops"."mcp_tool_calls" ADD CONSTRAINT "mcp_tool_calls_grant_id_mcp_grants_id_fk" FOREIGN KEY ("grant_id") REFERENCES "ops"."mcp_grants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "mcp_authorizations_code_hash_uq" ON "ops"."mcp_authorizations" USING btree ("code_hash");--> statement-breakpoint
CREATE INDEX "mcp_authorizations_client_idx" ON "ops"."mcp_authorizations" USING btree ("client_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mcp_confirmations_token_hash_uq" ON "ops"."mcp_confirmations" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "mcp_confirmations_doctor_idx" ON "ops"."mcp_confirmations" USING btree ("doctor_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "mcp_grants_access_hash_uq" ON "ops"."mcp_grants" USING btree ("access_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "mcp_grants_refresh_hash_uq" ON "ops"."mcp_grants" USING btree ("refresh_hash");--> statement-breakpoint
CREATE INDEX "mcp_grants_doctor_idx" ON "ops"."mcp_grants" USING btree ("doctor_id","created_at");--> statement-breakpoint
CREATE INDEX "mcp_tool_calls_doctor_idx" ON "ops"."mcp_tool_calls" USING btree ("doctor_id","created_at");