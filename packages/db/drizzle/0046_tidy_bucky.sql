CREATE TABLE "path"."plan_says" (
	"doctor_id" uuid PRIMARY KEY NOT NULL,
	"day" date NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "plan_says_count_ck" CHECK ("path"."plan_says"."count" >= 0)
);
