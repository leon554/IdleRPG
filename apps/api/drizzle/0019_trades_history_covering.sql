DROP INDEX "trades_resource_history_index";--> statement-breakpoint
DROP INDEX "trades_equipment_history_index";--> statement-breakpoint
CREATE INDEX "trades_resource_history_index" ON "trades" USING btree ("resourceId","rarityId","tradedAt","unitPrice","quantity") WHERE "trades"."resourceId" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "trades_equipment_history_index" ON "trades" USING btree ("equipmentId","rarityId","tradedAt","unitPrice","quantity") WHERE "trades"."equipmentId" IS NOT NULL;