CREATE TABLE "learning"."section_notes" (
	"id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"section" text NOT NULL,
	"text" text NOT NULL,
	"topic_version" integer NOT NULL,
	"heading_print" text,
	"step" integer NOT NULL,
	"body_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "section_notes_doctor_id_id_pk" PRIMARY KEY("doctor_id","id"),
	CONSTRAINT "section_notes_step_ck" CHECK ("learning"."section_notes"."step" >= 1),
	CONSTRAINT "section_notes_text_ck" CHECK (char_length("learning"."section_notes"."text") between 1 and 2000)
);
--> statement-breakpoint
CREATE INDEX "section_notes_note_idx" ON "learning"."section_notes" USING btree ("doctor_id","topic_slug");--> statement-breakpoint
CREATE INDEX "section_notes_deleted_idx" ON "learning"."section_notes" USING btree ("deleted_at") WHERE "learning"."section_notes"."deleted_at" is not null;