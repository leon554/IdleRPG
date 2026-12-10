ALTER TABLE "recipes" ADD COLUMN "tier" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_tier_check" CHECK ("recipes"."tier" >= 1);