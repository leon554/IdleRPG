-- New ore names: Stone/Copper/Iron/Silver/Obsidian become Iron/Gold/Diamond/Mossium/Magmite (tiers 1-5),
-- along with their bars, veins, tools and recipes. The old "Diamond" gem becomes "Diamond Shard".
-- Several ids are reused by a different item (old iron_* tools become diamond_*, then old stone_* become iron_*),
-- so each kind is renamed in an order where the new id is always free. Every rename moves players' stacks,
-- tasks, equipped items and market rows, and is a no-op when the old id doesn't exist (fresh databases).
-- New rows copy the old one; the seed then sets the final names and numbers.

-- ── Resources ──

-- resource diamond -> diamond_shard
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'diamond_shard', "categoryId", 'Diamond Shard', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'diamond' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond_shard', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'diamond'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'diamond';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'diamond_shard' WHERE "resourceId" = 'diamond';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'diamond_shard' WHERE "resourceId" = 'diamond';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'diamond_shard' WHERE "resourceId" = 'diamond';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'diamond_shard' WHERE "mainResourceId" = 'diamond';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'diamond_shard' WHERE "outputResourceId" = 'diamond';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'diamond_shard' WHERE "resourceId" = 'diamond';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'diamond_shard' WHERE "resourceId" = 'diamond';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'diamond';--> statement-breakpoint

-- resource iron_ore -> diamond
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'diamond', "categoryId", 'Diamond', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'iron_ore' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'iron_ore'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'diamond' WHERE "resourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'diamond' WHERE "resourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'diamond' WHERE "resourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'diamond' WHERE "mainResourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'diamond' WHERE "outputResourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'diamond' WHERE "resourceId" = 'iron_ore';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'diamond' WHERE "resourceId" = 'iron_ore';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'iron_ore';--> statement-breakpoint

-- resource stone_ore -> iron
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'iron', "categoryId", 'Iron', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'stone_ore' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'iron', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'stone_ore'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'iron' WHERE "resourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'iron' WHERE "resourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'iron' WHERE "resourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'iron' WHERE "mainResourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'iron' WHERE "outputResourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'iron' WHERE "resourceId" = 'stone_ore';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'iron' WHERE "resourceId" = 'stone_ore';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'stone_ore';--> statement-breakpoint

-- resource copper_ore -> gold
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'gold', "categoryId", 'Gold', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'copper_ore' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'gold', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'copper_ore'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'gold' WHERE "resourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'gold' WHERE "resourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'gold' WHERE "resourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'gold' WHERE "mainResourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'gold' WHERE "outputResourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'gold' WHERE "resourceId" = 'copper_ore';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'gold' WHERE "resourceId" = 'copper_ore';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'copper_ore';--> statement-breakpoint

-- resource silver_ore -> mossium
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'mossium', "categoryId", 'Mossium', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'silver_ore' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'mossium', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'silver_ore'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'mossium' WHERE "resourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'mossium' WHERE "resourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'mossium' WHERE "resourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'mossium' WHERE "mainResourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'mossium' WHERE "outputResourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'mossium' WHERE "resourceId" = 'silver_ore';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'mossium' WHERE "resourceId" = 'silver_ore';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'silver_ore';--> statement-breakpoint

-- resource obsidian_ore -> magmite
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'magmite', "categoryId", 'Magmite', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'obsidian_ore' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'magmite', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'obsidian_ore'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'magmite' WHERE "resourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'magmite' WHERE "resourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'magmite' WHERE "resourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'magmite' WHERE "mainResourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'magmite' WHERE "outputResourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'magmite' WHERE "resourceId" = 'obsidian_ore';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'magmite' WHERE "resourceId" = 'obsidian_ore';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'obsidian_ore';--> statement-breakpoint

-- resource iron_bar -> diamond_bar
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'diamond_bar', "categoryId", 'Diamond Bar', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'iron_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond_bar', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'iron_bar'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'diamond_bar' WHERE "resourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'diamond_bar' WHERE "resourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'diamond_bar' WHERE "resourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'diamond_bar' WHERE "mainResourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'diamond_bar' WHERE "outputResourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'diamond_bar' WHERE "resourceId" = 'iron_bar';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'diamond_bar' WHERE "resourceId" = 'iron_bar';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'iron_bar';--> statement-breakpoint

-- resource copper_bar -> gold_bar
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'gold_bar', "categoryId", 'Gold Bar', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'copper_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'gold_bar', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'copper_bar'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'gold_bar' WHERE "resourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'gold_bar' WHERE "resourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'gold_bar' WHERE "resourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'gold_bar' WHERE "mainResourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'gold_bar' WHERE "outputResourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'gold_bar' WHERE "resourceId" = 'copper_bar';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'gold_bar' WHERE "resourceId" = 'copper_bar';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'copper_bar';--> statement-breakpoint

-- resource silver_bar -> mossium_bar
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'mossium_bar', "categoryId", 'Mossium Bar', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'silver_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'mossium_bar', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'silver_bar'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'mossium_bar' WHERE "resourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'mossium_bar' WHERE "resourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'mossium_bar' WHERE "resourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'mossium_bar' WHERE "mainResourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'mossium_bar' WHERE "outputResourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'mossium_bar' WHERE "resourceId" = 'silver_bar';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'mossium_bar' WHERE "resourceId" = 'silver_bar';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'silver_bar';--> statement-breakpoint

-- resource obsidian_bar -> magmite_bar
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT 'magmite_bar', "categoryId", 'Magmite Bar', "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice"
    FROM "resources" WHERE "id" = 'obsidian_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", 'magmite_bar', "rarityId", "quantity" FROM "resourceCollection" WHERE "resourceId" = 'obsidian_bar'
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "taskRecipeInput" SET "resourceId" = 'magmite_bar' WHERE "resourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "marketListing" SET "resourceId" = 'magmite_bar' WHERE "resourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "trades" SET "resourceId" = 'magmite_bar' WHERE "resourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "resourceGatheringGroup" SET "mainResourceId" = 'magmite_bar' WHERE "mainResourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "recipes" SET "outputResourceId" = 'magmite_bar' WHERE "outputResourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "requiredResources" SET "resourceId" = 'magmite_bar' WHERE "resourceId" = 'obsidian_bar';--> statement-breakpoint
UPDATE "gatheringGroupSecondaryResources" SET "resourceId" = 'magmite_bar' WHERE "resourceId" = 'obsidian_bar';--> statement-breakpoint
DELETE FROM "resources" WHERE "id" = 'obsidian_bar';--> statement-breakpoint

-- ── Equipment ──

-- equipment iron_pickaxe -> diamond_pickaxe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'diamond_pickaxe', 'Diamond Pickaxe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'iron_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'diamond_pickaxe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'iron_pickaxe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond_pickaxe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'iron_pickaxe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'iron_pickaxe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'diamond_pickaxe' WHERE "equipmentId" = 'iron_pickaxe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'diamond_pickaxe' WHERE "outputEquipmentId" = 'iron_pickaxe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'diamond_pickaxe' WHERE "equipmentId" = 'iron_pickaxe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'diamond_pickaxe' WHERE "equipmentId" = 'iron_pickaxe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'iron_pickaxe';--> statement-breakpoint

-- equipment iron_axe -> diamond_axe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'diamond_axe', 'Diamond Axe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'iron_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'diamond_axe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'iron_axe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond_axe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'iron_axe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'iron_axe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'diamond_axe' WHERE "equipmentId" = 'iron_axe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'diamond_axe' WHERE "outputEquipmentId" = 'iron_axe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'diamond_axe' WHERE "equipmentId" = 'iron_axe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'diamond_axe' WHERE "equipmentId" = 'iron_axe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'iron_axe';--> statement-breakpoint

-- equipment iron_spade -> diamond_spade
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'diamond_spade', 'Diamond Spade', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'iron_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'diamond_spade', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'iron_spade'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond_spade', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'iron_spade'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'iron_spade';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'diamond_spade' WHERE "equipmentId" = 'iron_spade';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'diamond_spade' WHERE "outputEquipmentId" = 'iron_spade';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'diamond_spade' WHERE "equipmentId" = 'iron_spade';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'diamond_spade' WHERE "equipmentId" = 'iron_spade';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'iron_spade';--> statement-breakpoint

-- equipment iron_spear -> diamond_spear
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'diamond_spear', 'Diamond Spear', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'iron_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'diamond_spear', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'iron_spear'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'diamond_spear', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'iron_spear'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'iron_spear';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'diamond_spear' WHERE "equipmentId" = 'iron_spear';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'diamond_spear' WHERE "outputEquipmentId" = 'iron_spear';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'diamond_spear' WHERE "equipmentId" = 'iron_spear';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'diamond_spear' WHERE "equipmentId" = 'iron_spear';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'iron_spear';--> statement-breakpoint

-- equipment stone_pickaxe -> iron_pickaxe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'iron_pickaxe', 'Iron Pickaxe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'stone_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'iron_pickaxe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'stone_pickaxe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'iron_pickaxe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'stone_pickaxe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'stone_pickaxe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'iron_pickaxe' WHERE "equipmentId" = 'stone_pickaxe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'iron_pickaxe' WHERE "outputEquipmentId" = 'stone_pickaxe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'iron_pickaxe' WHERE "equipmentId" = 'stone_pickaxe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'iron_pickaxe' WHERE "equipmentId" = 'stone_pickaxe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'stone_pickaxe';--> statement-breakpoint

-- equipment stone_axe -> iron_axe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'iron_axe', 'Iron Axe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'stone_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'iron_axe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'stone_axe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'iron_axe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'stone_axe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'stone_axe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'iron_axe' WHERE "equipmentId" = 'stone_axe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'iron_axe' WHERE "outputEquipmentId" = 'stone_axe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'iron_axe' WHERE "equipmentId" = 'stone_axe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'iron_axe' WHERE "equipmentId" = 'stone_axe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'stone_axe';--> statement-breakpoint

-- equipment stone_spade -> iron_spade
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'iron_spade', 'Iron Spade', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'stone_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'iron_spade', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'stone_spade'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'iron_spade', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'stone_spade'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'stone_spade';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'iron_spade' WHERE "equipmentId" = 'stone_spade';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'iron_spade' WHERE "outputEquipmentId" = 'stone_spade';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'iron_spade' WHERE "equipmentId" = 'stone_spade';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'iron_spade' WHERE "equipmentId" = 'stone_spade';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'stone_spade';--> statement-breakpoint

-- equipment stone_spear -> iron_spear
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'iron_spear', 'Iron Spear', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'stone_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'iron_spear', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'stone_spear'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'iron_spear', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'stone_spear'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'stone_spear';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'iron_spear' WHERE "equipmentId" = 'stone_spear';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'iron_spear' WHERE "outputEquipmentId" = 'stone_spear';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'iron_spear' WHERE "equipmentId" = 'stone_spear';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'iron_spear' WHERE "equipmentId" = 'stone_spear';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'stone_spear';--> statement-breakpoint

-- equipment copper_pickaxe -> gold_pickaxe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'gold_pickaxe', 'Gold Pickaxe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'copper_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'gold_pickaxe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'copper_pickaxe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'gold_pickaxe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'copper_pickaxe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'copper_pickaxe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'gold_pickaxe' WHERE "equipmentId" = 'copper_pickaxe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'gold_pickaxe' WHERE "outputEquipmentId" = 'copper_pickaxe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'gold_pickaxe' WHERE "equipmentId" = 'copper_pickaxe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'gold_pickaxe' WHERE "equipmentId" = 'copper_pickaxe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'copper_pickaxe';--> statement-breakpoint

-- equipment copper_axe -> gold_axe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'gold_axe', 'Gold Axe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'copper_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'gold_axe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'copper_axe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'gold_axe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'copper_axe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'copper_axe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'gold_axe' WHERE "equipmentId" = 'copper_axe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'gold_axe' WHERE "outputEquipmentId" = 'copper_axe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'gold_axe' WHERE "equipmentId" = 'copper_axe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'gold_axe' WHERE "equipmentId" = 'copper_axe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'copper_axe';--> statement-breakpoint

-- equipment copper_spade -> gold_spade
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'gold_spade', 'Gold Spade', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'copper_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'gold_spade', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'copper_spade'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'gold_spade', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'copper_spade'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'copper_spade';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'gold_spade' WHERE "equipmentId" = 'copper_spade';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'gold_spade' WHERE "outputEquipmentId" = 'copper_spade';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'gold_spade' WHERE "equipmentId" = 'copper_spade';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'gold_spade' WHERE "equipmentId" = 'copper_spade';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'copper_spade';--> statement-breakpoint

-- equipment copper_spear -> gold_spear
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'gold_spear', 'Gold Spear', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'copper_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'gold_spear', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'copper_spear'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'gold_spear', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'copper_spear'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'copper_spear';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'gold_spear' WHERE "equipmentId" = 'copper_spear';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'gold_spear' WHERE "outputEquipmentId" = 'copper_spear';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'gold_spear' WHERE "equipmentId" = 'copper_spear';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'gold_spear' WHERE "equipmentId" = 'copper_spear';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'copper_spear';--> statement-breakpoint

-- equipment silver_pickaxe -> mossium_pickaxe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'mossium_pickaxe', 'Mossium Pickaxe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'silver_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'mossium_pickaxe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'silver_pickaxe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'mossium_pickaxe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'silver_pickaxe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'silver_pickaxe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'mossium_pickaxe' WHERE "equipmentId" = 'silver_pickaxe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'mossium_pickaxe' WHERE "outputEquipmentId" = 'silver_pickaxe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'mossium_pickaxe' WHERE "equipmentId" = 'silver_pickaxe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'mossium_pickaxe' WHERE "equipmentId" = 'silver_pickaxe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'silver_pickaxe';--> statement-breakpoint

-- equipment silver_axe -> mossium_axe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'mossium_axe', 'Mossium Axe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'silver_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'mossium_axe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'silver_axe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'mossium_axe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'silver_axe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'silver_axe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'mossium_axe' WHERE "equipmentId" = 'silver_axe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'mossium_axe' WHERE "outputEquipmentId" = 'silver_axe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'mossium_axe' WHERE "equipmentId" = 'silver_axe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'mossium_axe' WHERE "equipmentId" = 'silver_axe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'silver_axe';--> statement-breakpoint

-- equipment silver_spade -> mossium_spade
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'mossium_spade', 'Mossium Spade', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'silver_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'mossium_spade', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'silver_spade'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'mossium_spade', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'silver_spade'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'silver_spade';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'mossium_spade' WHERE "equipmentId" = 'silver_spade';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'mossium_spade' WHERE "outputEquipmentId" = 'silver_spade';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'mossium_spade' WHERE "equipmentId" = 'silver_spade';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'mossium_spade' WHERE "equipmentId" = 'silver_spade';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'silver_spade';--> statement-breakpoint

-- equipment silver_spear -> mossium_spear
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'mossium_spear', 'Mossium Spear', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'silver_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'mossium_spear', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'silver_spear'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'mossium_spear', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'silver_spear'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'silver_spear';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'mossium_spear' WHERE "equipmentId" = 'silver_spear';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'mossium_spear' WHERE "outputEquipmentId" = 'silver_spear';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'mossium_spear' WHERE "equipmentId" = 'silver_spear';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'mossium_spear' WHERE "equipmentId" = 'silver_spear';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'silver_spear';--> statement-breakpoint

-- equipment obsidian_pickaxe -> magmite_pickaxe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'magmite_pickaxe', 'Magmite Pickaxe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'obsidian_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'magmite_pickaxe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'obsidian_pickaxe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'magmite_pickaxe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_pickaxe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_pickaxe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'magmite_pickaxe' WHERE "equipmentId" = 'obsidian_pickaxe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'magmite_pickaxe' WHERE "outputEquipmentId" = 'obsidian_pickaxe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'magmite_pickaxe' WHERE "equipmentId" = 'obsidian_pickaxe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'magmite_pickaxe' WHERE "equipmentId" = 'obsidian_pickaxe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'obsidian_pickaxe';--> statement-breakpoint

-- equipment obsidian_axe -> magmite_axe
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'magmite_axe', 'Magmite Axe', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'obsidian_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'magmite_axe', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'obsidian_axe'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'magmite_axe', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_axe'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_axe';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'magmite_axe' WHERE "equipmentId" = 'obsidian_axe';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'magmite_axe' WHERE "outputEquipmentId" = 'obsidian_axe';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'magmite_axe' WHERE "equipmentId" = 'obsidian_axe';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'magmite_axe' WHERE "equipmentId" = 'obsidian_axe';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'obsidian_axe';--> statement-breakpoint

-- equipment obsidian_spade -> magmite_spade
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'magmite_spade', 'Magmite Spade', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'obsidian_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'magmite_spade', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'obsidian_spade'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'magmite_spade', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_spade'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_spade';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'magmite_spade' WHERE "equipmentId" = 'obsidian_spade';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'magmite_spade' WHERE "outputEquipmentId" = 'obsidian_spade';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'magmite_spade' WHERE "equipmentId" = 'obsidian_spade';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'magmite_spade' WHERE "equipmentId" = 'obsidian_spade';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'obsidian_spade';--> statement-breakpoint

-- equipment obsidian_spear -> magmite_spear
INSERT INTO "equipment" ("id", "name", "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT 'magmite_spear', 'Magmite Spear', "categoryId", "typeId", "tier", "levelRequirement", "vendorPrice"
    FROM "equipment" WHERE "id" = 'obsidian_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT 'magmite_spear', "rarityId", "progress", "quality", "yield", "gatheringPoints" FROM "equipmentStats" WHERE "equipmentId" = 'obsidian_spear'
    ON CONFLICT ("equipmentId", "rarityId") DO NOTHING;--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity")
    SELECT "inventoryId", 'magmite_spear', "rarityId", "quantity" FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_spear'
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" = 'obsidian_spear';--> statement-breakpoint
UPDATE "equippedItem" SET "equipmentId" = 'magmite_spear' WHERE "equipmentId" = 'obsidian_spear';--> statement-breakpoint
UPDATE "recipes" SET "outputEquipmentId" = 'magmite_spear' WHERE "outputEquipmentId" = 'obsidian_spear';--> statement-breakpoint
UPDATE "marketListing" SET "equipmentId" = 'magmite_spear' WHERE "equipmentId" = 'obsidian_spear';--> statement-breakpoint
UPDATE "trades" SET "equipmentId" = 'magmite_spear' WHERE "equipmentId" = 'obsidian_spear';--> statement-breakpoint
DELETE FROM "equipment" WHERE "id" = 'obsidian_spear';--> statement-breakpoint

-- ── Recipes ──

-- recipe iron_bar -> diamond_bar
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'diamond_bar', 'Diamond Bar', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'iron_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'diamond_bar', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'iron_bar' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'diamond_bar' WHERE "recipeId" = 'iron_bar';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'iron_bar';--> statement-breakpoint

-- recipe iron_pickaxe -> diamond_pickaxe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'diamond_pickaxe', 'Diamond Pickaxe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'iron_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'diamond_pickaxe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'iron_pickaxe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'diamond_pickaxe' WHERE "recipeId" = 'iron_pickaxe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'iron_pickaxe';--> statement-breakpoint

-- recipe iron_axe -> diamond_axe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'diamond_axe', 'Diamond Axe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'iron_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'diamond_axe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'iron_axe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'diamond_axe' WHERE "recipeId" = 'iron_axe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'iron_axe';--> statement-breakpoint

-- recipe iron_spade -> diamond_spade
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'diamond_spade', 'Diamond Spade', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'iron_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'diamond_spade', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'iron_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'diamond_spade' WHERE "recipeId" = 'iron_spade';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'iron_spade';--> statement-breakpoint

-- recipe iron_spear -> diamond_spear
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'diamond_spear', 'Diamond Spear', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'iron_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'diamond_spear', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'iron_spear' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'diamond_spear' WHERE "recipeId" = 'iron_spear';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'iron_spear';--> statement-breakpoint

-- recipe stone_pickaxe -> iron_pickaxe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'iron_pickaxe', 'Iron Pickaxe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'stone_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'iron_pickaxe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'stone_pickaxe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'iron_pickaxe' WHERE "recipeId" = 'stone_pickaxe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'stone_pickaxe';--> statement-breakpoint

-- recipe stone_axe -> iron_axe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'iron_axe', 'Iron Axe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'stone_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'iron_axe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'stone_axe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'iron_axe' WHERE "recipeId" = 'stone_axe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'stone_axe';--> statement-breakpoint

-- recipe stone_spade -> iron_spade
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'iron_spade', 'Iron Spade', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'stone_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'iron_spade', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'stone_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'iron_spade' WHERE "recipeId" = 'stone_spade';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'stone_spade';--> statement-breakpoint

-- recipe stone_spear -> iron_spear
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'iron_spear', 'Iron Spear', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'stone_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'iron_spear', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'stone_spear' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'iron_spear' WHERE "recipeId" = 'stone_spear';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'stone_spear';--> statement-breakpoint

-- recipe copper_bar -> gold_bar
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'gold_bar', 'Gold Bar', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'copper_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'gold_bar', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'copper_bar' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'gold_bar' WHERE "recipeId" = 'copper_bar';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'copper_bar';--> statement-breakpoint

-- recipe copper_pickaxe -> gold_pickaxe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'gold_pickaxe', 'Gold Pickaxe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'copper_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'gold_pickaxe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'copper_pickaxe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'gold_pickaxe' WHERE "recipeId" = 'copper_pickaxe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'copper_pickaxe';--> statement-breakpoint

-- recipe copper_axe -> gold_axe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'gold_axe', 'Gold Axe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'copper_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'gold_axe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'copper_axe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'gold_axe' WHERE "recipeId" = 'copper_axe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'copper_axe';--> statement-breakpoint

-- recipe copper_spade -> gold_spade
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'gold_spade', 'Gold Spade', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'copper_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'gold_spade', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'copper_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'gold_spade' WHERE "recipeId" = 'copper_spade';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'copper_spade';--> statement-breakpoint

-- recipe copper_spear -> gold_spear
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'gold_spear', 'Gold Spear', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'copper_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'gold_spear', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'copper_spear' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'gold_spear' WHERE "recipeId" = 'copper_spear';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'copper_spear';--> statement-breakpoint

-- recipe silver_bar -> mossium_bar
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'mossium_bar', 'Mossium Bar', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'silver_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'mossium_bar', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'silver_bar' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'mossium_bar' WHERE "recipeId" = 'silver_bar';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'silver_bar';--> statement-breakpoint

-- recipe silver_pickaxe -> mossium_pickaxe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'mossium_pickaxe', 'Mossium Pickaxe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'silver_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'mossium_pickaxe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'silver_pickaxe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'mossium_pickaxe' WHERE "recipeId" = 'silver_pickaxe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'silver_pickaxe';--> statement-breakpoint

-- recipe silver_axe -> mossium_axe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'mossium_axe', 'Mossium Axe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'silver_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'mossium_axe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'silver_axe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'mossium_axe' WHERE "recipeId" = 'silver_axe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'silver_axe';--> statement-breakpoint

-- recipe silver_spade -> mossium_spade
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'mossium_spade', 'Mossium Spade', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'silver_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'mossium_spade', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'silver_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'mossium_spade' WHERE "recipeId" = 'silver_spade';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'silver_spade';--> statement-breakpoint

-- recipe silver_spear -> mossium_spear
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'mossium_spear', 'Mossium Spear', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'silver_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'mossium_spear', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'silver_spear' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'mossium_spear' WHERE "recipeId" = 'silver_spear';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'silver_spear';--> statement-breakpoint

-- recipe obsidian_bar -> magmite_bar
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'magmite_bar', 'Magmite Bar', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'obsidian_bar' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'magmite_bar', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'obsidian_bar' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'magmite_bar' WHERE "recipeId" = 'obsidian_bar';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'obsidian_bar';--> statement-breakpoint

-- recipe obsidian_pickaxe -> magmite_pickaxe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'magmite_pickaxe', 'Magmite Pickaxe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'obsidian_pickaxe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'magmite_pickaxe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'obsidian_pickaxe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'magmite_pickaxe' WHERE "recipeId" = 'obsidian_pickaxe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'obsidian_pickaxe';--> statement-breakpoint

-- recipe obsidian_axe -> magmite_axe
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'magmite_axe', 'Magmite Axe', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'obsidian_axe' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'magmite_axe', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'obsidian_axe' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'magmite_axe' WHERE "recipeId" = 'obsidian_axe';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'obsidian_axe';--> statement-breakpoint

-- recipe obsidian_spade -> magmite_spade
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'magmite_spade', 'Magmite Spade', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'obsidian_spade' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'magmite_spade', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'obsidian_spade' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'magmite_spade' WHERE "recipeId" = 'obsidian_spade';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'obsidian_spade';--> statement-breakpoint

-- recipe obsidian_spear -> magmite_spear
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT 'magmite_spear', 'Magmite Spear', "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement"
    FROM "recipes" WHERE "id" = 'obsidian_spear' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "requiredResources" ("recipeId", "resourceId", "amount")
    SELECT 'magmite_spear', "resourceId", "amount" FROM "requiredResources" WHERE "recipeId" = 'obsidian_spear' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "recipeId" = 'magmite_spear' WHERE "recipeId" = 'obsidian_spear';--> statement-breakpoint
DELETE FROM "recipes" WHERE "id" = 'obsidian_spear';--> statement-breakpoint

-- ── Gathering groups ──
-- A group is copied to its new id before the old one is deleted, so for a moment two groups share a main
-- resource. Lift that unique rule while moving them; it's re-added (and re-checked) at the end.
ALTER TABLE "resourceGatheringGroup" DROP CONSTRAINT "resourceGatheringGroup_mainResourceId_unique";--> statement-breakpoint

-- gathering group iron_vein -> diamond_vein
INSERT INTO "resourceGatheringGroup" ("id", "name", "mainResourceId", "levelRequirement", "xpRequirement")
    SELECT 'diamond_vein', 'Diamond Vein', "mainResourceId", "levelRequirement", "xpRequirement"
    FROM "resourceGatheringGroup" WHERE "id" = 'iron_vein' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "gatheringGroupSecondaryResources" ("gatheringGroupId", "resourceId", "dropChance")
    SELECT 'diamond_vein', "resourceId", "dropChance" FROM "gatheringGroupSecondaryResources" WHERE "gatheringGroupId" = 'iron_vein' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "gatheringGroupId" = 'diamond_vein' WHERE "gatheringGroupId" = 'iron_vein';--> statement-breakpoint
DELETE FROM "resourceGatheringGroup" WHERE "id" = 'iron_vein';--> statement-breakpoint

-- gathering group stone_vein -> iron_vein
INSERT INTO "resourceGatheringGroup" ("id", "name", "mainResourceId", "levelRequirement", "xpRequirement")
    SELECT 'iron_vein', 'Iron Vein', "mainResourceId", "levelRequirement", "xpRequirement"
    FROM "resourceGatheringGroup" WHERE "id" = 'stone_vein' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "gatheringGroupSecondaryResources" ("gatheringGroupId", "resourceId", "dropChance")
    SELECT 'iron_vein', "resourceId", "dropChance" FROM "gatheringGroupSecondaryResources" WHERE "gatheringGroupId" = 'stone_vein' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "gatheringGroupId" = 'iron_vein' WHERE "gatheringGroupId" = 'stone_vein';--> statement-breakpoint
DELETE FROM "resourceGatheringGroup" WHERE "id" = 'stone_vein';--> statement-breakpoint

-- gathering group copper_vein -> gold_vein
INSERT INTO "resourceGatheringGroup" ("id", "name", "mainResourceId", "levelRequirement", "xpRequirement")
    SELECT 'gold_vein', 'Gold Vein', "mainResourceId", "levelRequirement", "xpRequirement"
    FROM "resourceGatheringGroup" WHERE "id" = 'copper_vein' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "gatheringGroupSecondaryResources" ("gatheringGroupId", "resourceId", "dropChance")
    SELECT 'gold_vein', "resourceId", "dropChance" FROM "gatheringGroupSecondaryResources" WHERE "gatheringGroupId" = 'copper_vein' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "gatheringGroupId" = 'gold_vein' WHERE "gatheringGroupId" = 'copper_vein';--> statement-breakpoint
DELETE FROM "resourceGatheringGroup" WHERE "id" = 'copper_vein';--> statement-breakpoint

-- gathering group silver_vein -> mossium_vein
INSERT INTO "resourceGatheringGroup" ("id", "name", "mainResourceId", "levelRequirement", "xpRequirement")
    SELECT 'mossium_vein', 'Mossium Vein', "mainResourceId", "levelRequirement", "xpRequirement"
    FROM "resourceGatheringGroup" WHERE "id" = 'silver_vein' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "gatheringGroupSecondaryResources" ("gatheringGroupId", "resourceId", "dropChance")
    SELECT 'mossium_vein', "resourceId", "dropChance" FROM "gatheringGroupSecondaryResources" WHERE "gatheringGroupId" = 'silver_vein' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "gatheringGroupId" = 'mossium_vein' WHERE "gatheringGroupId" = 'silver_vein';--> statement-breakpoint
DELETE FROM "resourceGatheringGroup" WHERE "id" = 'silver_vein';--> statement-breakpoint

-- gathering group obsidian_vein -> magmite_vein
INSERT INTO "resourceGatheringGroup" ("id", "name", "mainResourceId", "levelRequirement", "xpRequirement")
    SELECT 'magmite_vein', 'Magmite Vein', "mainResourceId", "levelRequirement", "xpRequirement"
    FROM "resourceGatheringGroup" WHERE "id" = 'obsidian_vein' ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
INSERT INTO "gatheringGroupSecondaryResources" ("gatheringGroupId", "resourceId", "dropChance")
    SELECT 'magmite_vein', "resourceId", "dropChance" FROM "gatheringGroupSecondaryResources" WHERE "gatheringGroupId" = 'obsidian_vein' ON CONFLICT DO NOTHING;--> statement-breakpoint
UPDATE "task" SET "gatheringGroupId" = 'magmite_vein' WHERE "gatheringGroupId" = 'obsidian_vein';--> statement-breakpoint
DELETE FROM "resourceGatheringGroup" WHERE "id" = 'obsidian_vein';--> statement-breakpoint
ALTER TABLE "resourceGatheringGroup" ADD CONSTRAINT "resourceGatheringGroup_mainResourceId_unique" UNIQUE ("mainResourceId");
