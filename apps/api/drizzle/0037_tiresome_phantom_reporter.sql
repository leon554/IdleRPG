CREATE TABLE "lottery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"houseFee" numeric DEFAULT '0.3',
	"drawTime" timestamp with time zone NOT NULL,
	"maxUserTickets" integer DEFAULT 5000,
	"winnerId" uuid,
	"ticketPrice" integer DEFAULT 10000,
	"winningAmount" numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lotteryEntry" (
	"userId" uuid NOT NULL,
	"lotteryId" uuid,
	"tickets" integer NOT NULL,
	CONSTRAINT "lotteryEntry_userId_pk" PRIMARY KEY("userId")
);
--> statement-breakpoint
ALTER TABLE "lottery" ADD CONSTRAINT "lottery_winnerId_users_id_fk" FOREIGN KEY ("winnerId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lotteryEntry" ADD CONSTRAINT "lotteryEntry_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lotteryEntry" ADD CONSTRAINT "lotteryEntry_lotteryId_lottery_id_fk" FOREIGN KEY ("lotteryId") REFERENCES "public"."lottery"("id") ON DELETE no action ON UPDATE no action;