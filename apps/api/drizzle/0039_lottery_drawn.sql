ALTER TABLE "lotteryEntry" DROP CONSTRAINT "lotteryEntry_lotteryId_lottery_id_fk";
--> statement-breakpoint
ALTER TABLE "lotteryEntry" DROP CONSTRAINT "lotteryEntry_userId_pk";--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "houseFee" SET DATA TYPE numeric;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "houseFee" SET DEFAULT 0.3;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "houseFee" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "maxUserTickets" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "ticketPrice" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "winningAmount" SET DATA TYPE bigint;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "winningAmount" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "lotteryEntry" ALTER COLUMN "lotteryId" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "lotteryEntry" ADD CONSTRAINT "lotteryEntry_userId_lotteryId_pk" PRIMARY KEY("userId","lotteryId");--> statement-breakpoint
ALTER TABLE "lottery" ADD COLUMN "number" integer NOT NULL GENERATED ALWAYS AS IDENTITY (sequence name "lottery_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1);--> statement-breakpoint
ALTER TABLE "lottery" ADD COLUMN "drawnAt" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "lotteryEntry" ADD CONSTRAINT "lotteryEntry_lotteryId_lottery_id_fk" FOREIGN KEY ("lotteryId") REFERENCES "public"."lottery"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lottery" DROP COLUMN "name";