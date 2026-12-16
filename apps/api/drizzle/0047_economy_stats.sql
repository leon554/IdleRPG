CREATE TABLE "dailyEconomySnapshot" (
	"day" date PRIMARY KEY NOT NULL,
	"totalGold" bigint NOT NULL,
	"ledgerTotal" bigint NOT NULL,
	"playersWithGold" integer NOT NULL,
	"activePlayers" integer NOT NULL,
	"newSignups" integer NOT NULL,
	"capturedAt" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dailyGoldFlow" (
	"day" date NOT NULL,
	"type" text NOT NULL,
	"amount" bigint NOT NULL,
	"entries" integer NOT NULL,
	CONSTRAINT "dailyGoldFlow_day_type_pk" PRIMARY KEY("day","type"),
	CONSTRAINT "dailyGoldFlow_type_check" CHECK ("dailyGoldFlow"."type" IN ('opening-balance', 'quest-reward', 'vendor-sell', 'lottery-payout', 'market-listing-fee', 'inventory-upgrade', 'lottery-ticket', 'account-deleted', 'market-escrow', 'market-escrow-refund', 'market-purchase', 'market-sale')),
	CONSTRAINT "dailyGoldFlow_entries_check" CHECK ("dailyGoldFlow"."entries" > 0)
);
--> statement-breakpoint
CREATE TABLE "dailyItemMarketStats" (
	"day" date NOT NULL,
	"itemKind" text NOT NULL,
	"itemId" text NOT NULL,
	"rarityId" text NOT NULL,
	"trades" integer NOT NULL,
	"itemsTraded" bigint NOT NULL,
	"goldTraded" bigint NOT NULL,
	"minUnitPrice" bigint NOT NULL,
	"maxUnitPrice" bigint NOT NULL,
	"uniqueBuyers" integer NOT NULL,
	"uniqueSellers" integer NOT NULL,
	CONSTRAINT "dailyItemMarketStats_day_itemKind_itemId_rarityId_pk" PRIMARY KEY("day","itemKind","itemId","rarityId"),
	CONSTRAINT "dailyItemMarketStats_itemKind_check" CHECK ("dailyItemMarketStats"."itemKind" IN ('resource', 'equipment')),
	CONSTRAINT "dailyItemMarketStats_counts_check" CHECK ("dailyItemMarketStats"."trades" > 0 AND "dailyItemMarketStats"."itemsTraded" > 0 AND "dailyItemMarketStats"."goldTraded" > 0),
	CONSTRAINT "dailyItemMarketStats_price_check" CHECK ("dailyItemMarketStats"."minUnitPrice" > 0 AND "dailyItemMarketStats"."maxUnitPrice" >= "dailyItemMarketStats"."minUnitPrice")
);
--> statement-breakpoint
ALTER TABLE "goldLedger" DROP CONSTRAINT "goldLedger_type_check";--> statement-breakpoint
ALTER TABLE "dailyItemMarketStats" ADD CONSTRAINT "dailyItemMarketStats_rarityId_rarity_id_fk" FOREIGN KEY ("rarityId") REFERENCES "public"."rarity"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dailyItemMarketStats_item_index" ON "dailyItemMarketStats" USING btree ("itemKind","itemId","rarityId","day");--> statement-breakpoint
ALTER TABLE "goldLedger" ADD CONSTRAINT "goldLedger_type_check" CHECK ("goldLedger"."type" IN ('opening-balance', 'quest-reward', 'vendor-sell', 'lottery-payout', 'market-listing-fee', 'inventory-upgrade', 'lottery-ticket', 'account-deleted', 'market-escrow', 'market-escrow-refund', 'market-purchase', 'market-sale'));