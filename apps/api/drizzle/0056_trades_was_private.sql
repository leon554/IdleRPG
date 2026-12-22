ALTER TABLE "trades" ADD COLUMN "wasPrivate" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "trades" SET "wasPrivate" = true FROM "marketListing" WHERE "marketListing"."id" = "trades"."listingId" AND "marketListing"."targetUserId" IS NOT NULL;
