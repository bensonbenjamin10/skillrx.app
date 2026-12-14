CREATE TABLE "billing"."meter_listen_spans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"doctor_id" uuid NOT NULL,
	"day_id" uuid NOT NULL,
	"topic_slug" text NOT NULL,
	"block_id" text NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"seconds" integer NOT NULL,
	"counted_seconds" integer NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meter_listen_spans_seconds_ck" CHECK ("billing"."meter_listen_spans"."seconds" > 0 and "billing"."meter_listen_spans"."seconds" <= 900 and "billing"."meter_listen_spans"."counted_seconds" >= 0 and "billing"."meter_listen_spans"."counted_seconds" <= "billing"."meter_listen_spans"."seconds")
);
--> statement-breakpoint
ALTER TABLE "billing"."meter_beats" ADD COLUMN "mode" text DEFAULT 'read' NOT NULL;--> statement-breakpoint
ALTER TABLE "billing"."meter_beats" ADD COLUMN "counted_from" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "billing"."meter_listen_spans" ADD CONSTRAINT "meter_listen_spans_day_id_meter_days_id_fk" FOREIGN KEY ("day_id") REFERENCES "billing"."meter_days"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meter_listen_spans_doctor_start_idx" ON "billing"."meter_listen_spans" USING btree ("doctor_id","started_at");--> statement-breakpoint
CREATE INDEX "meter_listen_spans_day_idx" ON "billing"."meter_listen_spans" USING btree ("day_id");--> statement-breakpoint
CREATE INDEX "meter_beats_doctor_counted_idx" ON "billing"."meter_beats" USING btree ("doctor_id","counted_from");--> statement-breakpoint
ALTER TABLE "billing"."meter_beats" ADD CONSTRAINT "meter_beats_mode_ck" CHECK ("billing"."meter_beats"."mode" in ('read', 'listen'));