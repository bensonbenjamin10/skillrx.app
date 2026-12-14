CREATE TABLE "learning"."listen_places" (
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"topic_version" integer NOT NULL,
	"section_id" text NOT NULL,
	"sentence_id" text NOT NULL,
	"voice" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listen_places_pk" PRIMARY KEY("doctor_id","topic_slug"),
	CONSTRAINT "listen_places_voice_ck" CHECK ("learning"."listen_places"."voice" in ('standard', 'teacher'))
);
--> statement-breakpoint
ALTER TABLE "learning"."attempts" DROP CONSTRAINT "attempts_confidence_ck";--> statement-breakpoint
ALTER TABLE "learning"."attempts" ADD COLUMN "source" text DEFAULT 'tap' NOT NULL;--> statement-breakpoint
ALTER TABLE "learning"."attempts" ADD CONSTRAINT "attempts_source_ck" CHECK (("learning"."attempts"."source" = 'tap' and "learning"."attempts"."confidence" in ('sure', 'guess')) or ("learning"."attempts"."source" = 'voice' and "learning"."attempts"."confidence" = 'unasked'));