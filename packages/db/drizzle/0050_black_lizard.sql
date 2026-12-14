ALTER TABLE "learning"."highlights" ADD COLUMN "style" text DEFAULT 'highlight' NOT NULL;--> statement-breakpoint
ALTER TABLE "learning"."highlights" ADD COLUMN "colour" text DEFAULT 'yellow' NOT NULL;--> statement-breakpoint
ALTER TABLE "learning"."highlights" ADD CONSTRAINT "highlights_style_ck" CHECK ("learning"."highlights"."style" in ('highlight', 'underline', 'circle'));--> statement-breakpoint
ALTER TABLE "learning"."highlights" ADD CONSTRAINT "highlights_colour_ck" CHECK ("learning"."highlights"."colour" in ('yellow', 'ink', 'red', 'blue'));