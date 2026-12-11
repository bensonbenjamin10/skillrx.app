CREATE TABLE "identity"."code_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_e164" text NOT NULL,
	"ip" text NOT NULL,
	"outcome" text DEFAULT 'wrong' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "code_checks_phone_idx" ON "identity"."code_checks" USING btree ("phone_e164","created_at");--> statement-breakpoint
CREATE INDEX "code_checks_ip_idx" ON "identity"."code_checks" USING btree ("ip","created_at");