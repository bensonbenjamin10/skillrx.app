CREATE TABLE "identity"."ad_measurement_changes" (
	"seq" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "identity"."ad_measurement_changes_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"doctor_id" uuid NOT NULL,
	"allowed" boolean NOT NULL,
	"source" text NOT NULL,
	"touched" boolean,
	"notice_version" text,
	"notice_hash" text,
	"app_version" text,
	"terms_version" text,
	"created_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
	CONSTRAINT "ad_measurement_changes_source_ck" CHECK ("identity"."ad_measurement_changes"."source" in ('sign_up', 'sign_in', 'me'))
);
--> statement-breakpoint
ALTER TABLE "identity"."doctors" ADD COLUMN "ad_measurement" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "identity"."ad_measurement_changes" ADD CONSTRAINT "ad_measurement_changes_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "identity"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ad_measurement_changes_doctor_idx" ON "identity"."ad_measurement_changes" USING btree ("doctor_id","seq");