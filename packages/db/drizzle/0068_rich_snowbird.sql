CREATE TABLE "updates"."opens" (
	"doctor_id" uuid NOT NULL,
	"article_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "opens_doctor_id_article_id_pk" PRIMARY KEY("doctor_id","article_id")
);
--> statement-breakpoint
ALTER TABLE "updates"."articles" ADD COLUMN "corrections" jsonb DEFAULT '[]'::jsonb NOT NULL;