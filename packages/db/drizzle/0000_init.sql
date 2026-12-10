CREATE SCHEMA "identity";
--> statement-breakpoint
CREATE TABLE "identity"."doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_e164" text NOT NULL,
	"display_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "doctors_phone_e164_unique" UNIQUE("phone_e164")
);
