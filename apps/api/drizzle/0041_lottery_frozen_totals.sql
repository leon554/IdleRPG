ALTER TABLE "lottery" DROP CONSTRAINT "lottery_winnerId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "lottery" ADD COLUMN "totalTickets" bigint;--> statement-breakpoint
ALTER TABLE "lottery" ADD COLUMN "prizePool" bigint;--> statement-breakpoint
ALTER TABLE "lottery" ADD CONSTRAINT "lottery_winnerId_users_id_fk" FOREIGN KEY ("winnerId") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
UPDATE "lottery" AS l
SET "totalTickets" = totals."tickets",
    "prizePool" = floor(totals."tickets" * l."ticketPrice" * (1 - l."houseFee"))::bigint
FROM (
    SELECT lo."id", COALESCE(SUM(e."tickets"), 0) AS "tickets"
    FROM "lottery" AS lo
    LEFT JOIN "lotteryEntry" AS e ON e."lotteryId" = lo."id"
    WHERE lo."drawnAt" IS NOT NULL
    GROUP BY lo."id"
) AS totals
WHERE l."id" = totals."id";
