CREATE TABLE "globalEffects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"effectType" text,
	"effectStregth" numeric,
	"category" text,
	"expireryDate" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "equipmentStats" ADD COLUMN "effectType" text;--> statement-breakpoint
ALTER TABLE "equipmentStats" ADD COLUMN "effectStregth" numeric;--> statement-breakpoint
ALTER TABLE "globalEffects" ADD CONSTRAINT "globalEffects_category_categories_id_fk" FOREIGN KEY ("category") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;