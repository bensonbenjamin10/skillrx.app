CREATE TABLE "learning"."saved_items" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"topic_slug" text NOT NULL,
	"anchor_id" text NOT NULL,
	"from_block" text,
	"topic_title" text NOT NULL,
	"title" text NOT NULL,
	"line" text,
	"label_id" uuid,
	"topic_version" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_items_kind_ck" CHECK ("learning"."saved_items"."kind" in ('section', 'question')),
	CONSTRAINT "saved_items_title_ck" CHECK (char_length("learning"."saved_items"."title") between 1 and 300),
	CONSTRAINT "saved_items_line_ck" CHECK (char_length("learning"."saved_items"."line") between 1 and 80)
);
--> statement-breakpoint
CREATE TABLE "learning"."saved_labels" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"name" text NOT NULL,
	"colour" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "saved_labels_name_ck" CHECK (char_length("learning"."saved_labels"."name") between 1 and 24),
	CONSTRAINT "saved_labels_colour_ck" CHECK ("learning"."saved_labels"."colour" in ('purple', 'amber', 'blue', 'teal'))
);
--> statement-breakpoint
ALTER TABLE "learning"."saved_items" ADD CONSTRAINT "saved_items_label_id_saved_labels_id_fk" FOREIGN KEY ("label_id") REFERENCES "learning"."saved_labels"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "saved_items_anchor_uq" ON "learning"."saved_items" USING btree ("doctor_id","kind","topic_slug","anchor_id");--> statement-breakpoint
CREATE INDEX "saved_items_label_idx" ON "learning"."saved_items" USING btree ("label_id");--> statement-breakpoint
CREATE INDEX "saved_labels_doctor_idx" ON "learning"."saved_labels" USING btree ("doctor_id");