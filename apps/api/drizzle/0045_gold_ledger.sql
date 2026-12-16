CREATE TABLE "goldLedger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid,
	"type" text NOT NULL,
	"amount" bigint NOT NULL,
	"balanceAfter" bigint NOT NULL,
	"refId" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "goldLedger_type_check" CHECK ("goldLedger"."type" IN ('opening-balance', 'quest-reward', 'vendor-sell', 'lottery-payout', 'market-listing-fee', 'inventory-upgrade', 'lottery-ticket', 'market-escrow', 'market-escrow-refund', 'market-purchase', 'market-sale')),
	CONSTRAINT "goldLedger_amount_check" CHECK ("goldLedger"."amount" <> 0),
	CONSTRAINT "goldLedger_balanceAfter_check" CHECK ("goldLedger"."balanceAfter" >= 0)
);
--> statement-breakpoint
ALTER TABLE "goldLedger" ADD CONSTRAINT "goldLedger_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "goldLedger_user_index" ON "goldLedger" USING btree ("userId","createdAt");--> statement-breakpoint
CREATE INDEX "goldLedger_type_index" ON "goldLedger" USING btree ("type","createdAt");--> statement-breakpoint
INSERT INTO "goldLedger" ("userId", "type", "amount", "balanceAfter") SELECT "userId", 'opening-balance', "gold", "gold" FROM "inventory" WHERE "gold" > 0;