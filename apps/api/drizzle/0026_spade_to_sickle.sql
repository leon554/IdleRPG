INSERT INTO "equipmentType" ("id", "name") VALUES ('sickle', 'Sickle') ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipment" ("id", "name", "typeId", "vendorPrice", "levelRequirement", "tier")
    SELECT replace("id", '_spade', '_sickle'), replace("name", 'Spade', 'Sickle'), 'sickle', "vendorPrice", "levelRequirement", "tier"
    FROM "equipment" WHERE "id" LIKE '%\_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT replace("equipmentId", '_spade', '_sickle'), "rarityId", "progress", "quality", "yield", "gatheringPoints"
    FROM "equipmentStats" WHERE "equipmentId" LIKE '%\_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCategory" ("equipmentId", "categoryId")
    SELECT replace("equipmentId", '_spade', '_sickle'), "categoryId"
    FROM "equipmentCategory" WHERE "equipmentId" LIKE '%\_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", replace("equipmentId", '_spade', '_sickle'), "rarityId", "quantity"
    FROM "equipmentCollection" WHERE "equipmentId" LIKE '%\_spade'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" LIKE '%\_spade';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = replace("equipmentId", '_spade', '_sickle') WHERE "equipmentId" LIKE '%\_spade';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = replace("equipmentId", '_spade', '_sickle') WHERE "equipmentId" LIKE '%\_spade';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = replace("equipmentId", '_spade', '_sickle') WHERE "equipmentId" LIKE '%\_spade';--> statement-breakpoint
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "levelRequirement", "progressRequirement", "qualityRequirement", "outputResourceId", "outputQuantity")
    SELECT replace("id", '_spade', '_sickle'), replace("name", 'Spade', 'Sickle'), "categoryId", replace("outputEquipmentId", '_spade', '_sickle'),
        "levelRequirement", "progressRequirement", "qualityRequirement", "outputResourceId", "outputQuantity"
    FROM "recipes" WHERE "outputEquipmentId" LIKE '%\_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT replace("recipeId", '_spade', '_sickle'), "resourceId", "amount"
    FROM "requiredResources" WHERE "recipeId" LIKE '%\_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = replace("recipeId", '_spade', '_sickle') WHERE "recipeId" LIKE '%\_spade';--> statement-breakpoint
DELETE FROM "recipes" WHERE "outputEquipmentId" LIKE '%\_spade';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" LIKE '%\_spade';
