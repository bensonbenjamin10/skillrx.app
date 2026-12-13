CREATE TABLE "identity"."erasures" (
	"doctor_id" uuid PRIMARY KEY NOT NULL,
	"request_id" uuid NOT NULL,
	"requested_at" timestamp with time zone NOT NULL,
	"requested_by" text DEFAULT 'doctor' NOT NULL,
	"admin_id" uuid,
	"due_on" date NOT NULL,
	"erase_after" timestamp with time zone NOT NULL,
	"state" text DEFAULT 'pending' NOT NULL,
	"erasing_since" timestamp with time zone,
	"finished_at" timestamp with time zone,
	CONSTRAINT "erasures_state_ck" CHECK ("identity"."erasures"."state" in ('pending', 'erasing', 'finished')),
	CONSTRAINT "erasures_requested_by_ck" CHECK ("identity"."erasures"."requested_by" in ('doctor', 'admin'))
);
--> statement-breakpoint
CREATE INDEX "erasures_state_idx" ON "identity"."erasures" USING btree ("state","erase_after");