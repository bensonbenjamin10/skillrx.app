CREATE TABLE "learning"."rx_demo_counts" (
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "rx_demo_counts_day_kind_key_pk" PRIMARY KEY("day","kind","key"),
	CONSTRAINT "rx_demo_counts_kind_ck" CHECK ("learning"."rx_demo_counts"."kind" in ('visitor', 'address', 'all')),
	CONSTRAINT "rx_demo_counts_count_ck" CHECK ("learning"."rx_demo_counts"."count" >= 0)
);
