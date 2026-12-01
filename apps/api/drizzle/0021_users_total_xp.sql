ALTER TABLE "users" ADD COLUMN "totalXp" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE "users" SET "totalXp" = totals."xp" FROM (SELECT "userId", sum("xp") AS "xp" FROM "categoryLevel" GROUP BY "userId") AS totals WHERE totals."userId" = "users"."id";--> statement-breakpoint
CREATE INDEX "users_leaderboard_index" ON "users" USING btree ("totalXp" DESC NULLS LAST,"createdAt","id");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_totalXp_check" CHECK ("users"."totalXp" >= 0);