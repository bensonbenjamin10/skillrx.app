CREATE TABLE "ops"."mcp_retired_refresh" (
	"refresh_hash" text PRIMARY KEY NOT NULL,
	"grant_id" uuid NOT NULL,
	"retired_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "ops"."mcp_authorizations_client_idx";--> statement-breakpoint
ALTER TABLE "ops"."mcp_authorizations" ADD COLUMN "user_agent" text;--> statement-breakpoint
ALTER TABLE "ops"."mcp_authorizations" ADD COLUMN "ip_hint" text;--> statement-breakpoint
ALTER TABLE "ops"."mcp_confirmations" ADD COLUMN "card_key_hash" text;--> statement-breakpoint
ALTER TABLE "ops"."mcp_grants" ADD COLUMN "authorization_id" uuid;--> statement-breakpoint
ALTER TABLE "ops"."mcp_retired_refresh" ADD CONSTRAINT "mcp_retired_refresh_grant_id_mcp_grants_id_fk" FOREIGN KEY ("grant_id") REFERENCES "ops"."mcp_grants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "mcp_retired_refresh_grant_idx" ON "ops"."mcp_retired_refresh" USING btree ("grant_id");--> statement-breakpoint
ALTER TABLE "ops"."mcp_grants" ADD CONSTRAINT "mcp_grants_authorization_id_mcp_authorizations_id_fk" FOREIGN KEY ("authorization_id") REFERENCES "ops"."mcp_authorizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "mcp_confirmations_expires_idx" ON "ops"."mcp_confirmations" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "mcp_grants_authorization_idx" ON "ops"."mcp_grants" USING btree ("authorization_id");--> statement-breakpoint
CREATE INDEX "mcp_authorizations_client_idx" ON "ops"."mcp_authorizations" USING btree ("client_id","created_at");