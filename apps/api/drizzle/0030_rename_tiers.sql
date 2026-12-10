CREATE TEMP TABLE "resource_map" ("old" text PRIMARY KEY, "new" text NOT NULL UNIQUE, "name" text NOT NULL);
--> statement-breakpoint
INSERT INTO "resource_map" ("old", "new", "name") VALUES
    ('gold', 'cobalt', 'Cobalt'),
    ('gold_bar', 'cobalt_bar', 'Cobalt Bar'),
    ('diamond', 'obsidian', 'Obsidian'),
    ('diamond_bar', 'obsidian_bar', 'Obsidian Bar'),
    ('mossium', 'rhodonite', 'Rhodonite'),
    ('mossium_bar', 'rhodonite_bar', 'Rhodonite Bar'),
    ('oak_log', 'maple_log', 'Maple Log'),
    ('oak_planks', 'maple_planks', 'Maple Planks'),
    ('maple_log', 'oak_log', 'Oak Log'),
    ('maple_planks', 'oak_planks', 'Oak Planks'),
    ('mahogany_log', 'redwood_log', 'Redwood Log'),
    ('mahogany_planks', 'redwood_planks', 'Redwood Planks'),
    ('redwood_log', 'ash_log', 'Ash Log'),
    ('redwood_planks', 'ash_planks', 'Ash Planks');
--> statement-breakpoint
CREATE TEMP TABLE "equipment_map" ("old" text PRIMARY KEY, "new" text NOT NULL UNIQUE, "name" text NOT NULL);
--> statement-breakpoint
INSERT INTO "equipment_map" ("old", "new", "name") VALUES
    ('gold_pickaxe', 'cobalt_pickaxe', 'Cobalt Pickaxe'),
    ('gold_axe', 'cobalt_axe', 'Cobalt Axe'),
    ('gold_sickle', 'cobalt_sickle', 'Cobalt Sickle'),
    ('gold_spear', 'cobalt_spear', 'Cobalt Spear'),
    ('gold_hammer', 'cobalt_hammer', 'Cobalt Hammer'),
    ('gold_saw', 'cobalt_saw', 'Cobalt Saw'),
    ('gold_needle', 'cobalt_needle', 'Cobalt Needle'),
    ('gold_leather_knife', 'cobalt_leather_knife', 'Cobalt Leather Knife'),
    ('gold_lantern', 'cobalt_lantern', 'Cobalt Lantern'),
    ('gold_log_hook', 'cobalt_log_hook', 'Cobalt Log Hook'),
    ('gold_shears', 'cobalt_shears', 'Cobalt Shears'),
    ('gold_skinning_knife', 'cobalt_skinning_knife', 'Cobalt Skinning Knife'),
    ('gold_tongs', 'cobalt_tongs', 'Cobalt Tongs'),
    ('gold_chisel', 'cobalt_chisel', 'Cobalt Chisel'),
    ('gold_file', 'cobalt_file', 'Cobalt File'),
    ('gold_thimble', 'cobalt_thimble', 'Cobalt Thimble'),
    ('gold_awl', 'cobalt_awl', 'Cobalt Awl'),
    ('diamond_pickaxe', 'obsidian_pickaxe', 'Obsidian Pickaxe'),
    ('diamond_axe', 'obsidian_axe', 'Obsidian Axe'),
    ('diamond_sickle', 'obsidian_sickle', 'Obsidian Sickle'),
    ('diamond_spear', 'obsidian_spear', 'Obsidian Spear'),
    ('diamond_hammer', 'obsidian_hammer', 'Obsidian Hammer'),
    ('diamond_saw', 'obsidian_saw', 'Obsidian Saw'),
    ('diamond_needle', 'obsidian_needle', 'Obsidian Needle'),
    ('diamond_leather_knife', 'obsidian_leather_knife', 'Obsidian Leather Knife'),
    ('diamond_lantern', 'obsidian_lantern', 'Obsidian Lantern'),
    ('diamond_log_hook', 'obsidian_log_hook', 'Obsidian Log Hook'),
    ('diamond_shears', 'obsidian_shears', 'Obsidian Shears'),
    ('diamond_skinning_knife', 'obsidian_skinning_knife', 'Obsidian Skinning Knife'),
    ('diamond_tongs', 'obsidian_tongs', 'Obsidian Tongs'),
    ('diamond_chisel', 'obsidian_chisel', 'Obsidian Chisel'),
    ('diamond_file', 'obsidian_file', 'Obsidian File'),
    ('diamond_thimble', 'obsidian_thimble', 'Obsidian Thimble'),
    ('diamond_awl', 'obsidian_awl', 'Obsidian Awl'),
    ('mossium_pickaxe', 'rhodonite_pickaxe', 'Rhodonite Pickaxe'),
    ('mossium_axe', 'rhodonite_axe', 'Rhodonite Axe'),
    ('mossium_sickle', 'rhodonite_sickle', 'Rhodonite Sickle'),
    ('mossium_spear', 'rhodonite_spear', 'Rhodonite Spear'),
    ('mossium_hammer', 'rhodonite_hammer', 'Rhodonite Hammer'),
    ('mossium_saw', 'rhodonite_saw', 'Rhodonite Saw'),
    ('mossium_needle', 'rhodonite_needle', 'Rhodonite Needle'),
    ('mossium_leather_knife', 'rhodonite_leather_knife', 'Rhodonite Leather Knife'),
    ('mossium_lantern', 'rhodonite_lantern', 'Rhodonite Lantern'),
    ('mossium_log_hook', 'rhodonite_log_hook', 'Rhodonite Log Hook'),
    ('mossium_shears', 'rhodonite_shears', 'Rhodonite Shears'),
    ('mossium_skinning_knife', 'rhodonite_skinning_knife', 'Rhodonite Skinning Knife'),
    ('mossium_tongs', 'rhodonite_tongs', 'Rhodonite Tongs'),
    ('mossium_chisel', 'rhodonite_chisel', 'Rhodonite Chisel'),
    ('mossium_file', 'rhodonite_file', 'Rhodonite File'),
    ('mossium_thimble', 'rhodonite_thimble', 'Rhodonite Thimble'),
    ('mossium_awl', 'rhodonite_awl', 'Rhodonite Awl');
--> statement-breakpoint
CREATE TEMP TABLE "recipe_map" ("old" text PRIMARY KEY, "new" text NOT NULL UNIQUE, "name" text NOT NULL);
--> statement-breakpoint
INSERT INTO "recipe_map" ("old", "new", "name") VALUES
    ('gold_bar', 'cobalt_bar', 'Cobalt Bar'),
    ('gold_pickaxe', 'cobalt_pickaxe', 'Cobalt Pickaxe'),
    ('gold_axe', 'cobalt_axe', 'Cobalt Axe'),
    ('gold_sickle', 'cobalt_sickle', 'Cobalt Sickle'),
    ('gold_spear', 'cobalt_spear', 'Cobalt Spear'),
    ('gold_hammer', 'cobalt_hammer', 'Cobalt Hammer'),
    ('gold_saw', 'cobalt_saw', 'Cobalt Saw'),
    ('gold_needle', 'cobalt_needle', 'Cobalt Needle'),
    ('gold_leather_knife', 'cobalt_leather_knife', 'Cobalt Leather Knife'),
    ('gold_lantern', 'cobalt_lantern', 'Cobalt Lantern'),
    ('gold_log_hook', 'cobalt_log_hook', 'Cobalt Log Hook'),
    ('gold_shears', 'cobalt_shears', 'Cobalt Shears'),
    ('gold_skinning_knife', 'cobalt_skinning_knife', 'Cobalt Skinning Knife'),
    ('gold_tongs', 'cobalt_tongs', 'Cobalt Tongs'),
    ('gold_chisel', 'cobalt_chisel', 'Cobalt Chisel'),
    ('gold_file', 'cobalt_file', 'Cobalt File'),
    ('gold_thimble', 'cobalt_thimble', 'Cobalt Thimble'),
    ('gold_awl', 'cobalt_awl', 'Cobalt Awl'),
    ('diamond_bar', 'obsidian_bar', 'Obsidian Bar'),
    ('diamond_pickaxe', 'obsidian_pickaxe', 'Obsidian Pickaxe'),
    ('diamond_axe', 'obsidian_axe', 'Obsidian Axe'),
    ('diamond_sickle', 'obsidian_sickle', 'Obsidian Sickle'),
    ('diamond_spear', 'obsidian_spear', 'Obsidian Spear'),
    ('diamond_hammer', 'obsidian_hammer', 'Obsidian Hammer'),
    ('diamond_saw', 'obsidian_saw', 'Obsidian Saw'),
    ('diamond_needle', 'obsidian_needle', 'Obsidian Needle'),
    ('diamond_leather_knife', 'obsidian_leather_knife', 'Obsidian Leather Knife'),
    ('diamond_lantern', 'obsidian_lantern', 'Obsidian Lantern'),
    ('diamond_log_hook', 'obsidian_log_hook', 'Obsidian Log Hook'),
    ('diamond_shears', 'obsidian_shears', 'Obsidian Shears'),
    ('diamond_skinning_knife', 'obsidian_skinning_knife', 'Obsidian Skinning Knife'),
    ('diamond_tongs', 'obsidian_tongs', 'Obsidian Tongs'),
    ('diamond_chisel', 'obsidian_chisel', 'Obsidian Chisel'),
    ('diamond_file', 'obsidian_file', 'Obsidian File'),
    ('diamond_thimble', 'obsidian_thimble', 'Obsidian Thimble'),
    ('diamond_awl', 'obsidian_awl', 'Obsidian Awl'),
    ('mossium_bar', 'rhodonite_bar', 'Rhodonite Bar'),
    ('mossium_pickaxe', 'rhodonite_pickaxe', 'Rhodonite Pickaxe'),
    ('mossium_axe', 'rhodonite_axe', 'Rhodonite Axe'),
    ('mossium_sickle', 'rhodonite_sickle', 'Rhodonite Sickle'),
    ('mossium_spear', 'rhodonite_spear', 'Rhodonite Spear'),
    ('mossium_hammer', 'rhodonite_hammer', 'Rhodonite Hammer'),
    ('mossium_saw', 'rhodonite_saw', 'Rhodonite Saw'),
    ('mossium_needle', 'rhodonite_needle', 'Rhodonite Needle'),
    ('mossium_leather_knife', 'rhodonite_leather_knife', 'Rhodonite Leather Knife'),
    ('mossium_lantern', 'rhodonite_lantern', 'Rhodonite Lantern'),
    ('mossium_log_hook', 'rhodonite_log_hook', 'Rhodonite Log Hook'),
    ('mossium_shears', 'rhodonite_shears', 'Rhodonite Shears'),
    ('mossium_skinning_knife', 'rhodonite_skinning_knife', 'Rhodonite Skinning Knife'),
    ('mossium_tongs', 'rhodonite_tongs', 'Rhodonite Tongs'),
    ('mossium_chisel', 'rhodonite_chisel', 'Rhodonite Chisel'),
    ('mossium_file', 'rhodonite_file', 'Rhodonite File'),
    ('mossium_thimble', 'rhodonite_thimble', 'Rhodonite Thimble'),
    ('mossium_awl', 'rhodonite_awl', 'Rhodonite Awl'),
    ('oak_planks', 'maple_planks', 'Maple Planks'),
    ('oak_coal', 'maple_coal', 'Maple Coal'),
    ('maple_planks', 'oak_planks', 'Oak Planks'),
    ('maple_coal', 'oak_coal', 'Oak Coal'),
    ('mahogany_planks', 'redwood_planks', 'Redwood Planks'),
    ('mahogany_coal', 'redwood_coal', 'Redwood Coal'),
    ('redwood_planks', 'ash_planks', 'Ash Planks'),
    ('redwood_coal', 'ash_coal', 'Ash Coal');
--> statement-breakpoint
CREATE TEMP TABLE "group_map" ("old" text PRIMARY KEY, "new" text NOT NULL UNIQUE, "name" text NOT NULL);
--> statement-breakpoint
INSERT INTO "group_map" ("old", "new", "name") VALUES
    ('gold_vein', 'cobalt_vein', 'Cobalt Vein'),
    ('diamond_vein', 'obsidian_vein', 'Obsidian Vein'),
    ('mossium_vein', 'rhodonite_vein', 'Rhodonite Vein'),
    ('oak_tree', 'maple_tree', 'Maple Tree'),
    ('maple_tree', 'oak_tree', 'Oak Tree'),
    ('mahogany_tree', 'redwood_tree', 'Redwood Tree'),
    ('redwood_tree', 'ash_tree', 'Ash Tree');
--> statement-breakpoint
INSERT INTO "resources" ("id", "categoryId", "itemName", "tier", "progressRequirement", "qualityRequirement", "yieldRequirement", "vendorPrice")
    SELECT m."new", r."categoryId", m."name", r."tier", r."progressRequirement", r."qualityRequirement", r."yieldRequirement", r."vendorPrice"
    FROM "resources" r JOIN "resource_map" m ON r."id" = m."old"
    WHERE NOT EXISTS (SELECT 1 FROM "resources" x WHERE x."id" = m."new");
--> statement-breakpoint
INSERT INTO "equipment" ("id", "name", "typeId", "tier", "levelRequirement", "vendorPrice")
    SELECT m."new", m."name", e."typeId", e."tier", e."levelRequirement", e."vendorPrice"
    FROM "equipment" e JOIN "equipment_map" m ON e."id" = m."old"
    WHERE NOT EXISTS (SELECT 1 FROM "equipment" x WHERE x."id" = m."new");
--> statement-breakpoint
INSERT INTO "equipmentStats" ("equipmentId", "rarityId", "progress", "quality", "yield", "gatheringPoints")
    SELECT m."new", s."rarityId", s."progress", s."quality", s."yield", s."gatheringPoints"
    FROM "equipmentStats" s JOIN "equipment_map" m ON s."equipmentId" = m."old"
    ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "equipmentCategory" ("equipmentId", "categoryId")
    SELECT m."new", c."categoryId"
    FROM "equipmentCategory" c JOIN "equipment_map" m ON c."equipmentId" = m."old"
    ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "recipes" ("id", "name", "categoryId", "outputEquipmentId", "outputResourceId", "outputQuantity", "levelRequirement", "progressRequirement", "qualityRequirement")
    SELECT m."new", m."name", r."categoryId",
        COALESCE(em."new", r."outputEquipmentId"), COALESCE(rm."new", r."outputResourceId"),
        r."outputQuantity", r."levelRequirement", r."progressRequirement", r."qualityRequirement"
    FROM "recipes" r JOIN "recipe_map" m ON r."id" = m."old"
    LEFT JOIN "equipment_map" em ON r."outputEquipmentId" = em."old"
    LEFT JOIN "resource_map" rm ON r."outputResourceId" = rm."old"
    WHERE NOT EXISTS (SELECT 1 FROM "recipes" x WHERE x."id" = m."new");
--> statement-breakpoint
INSERT INTO "resourceGatheringGroup" ("id", "name", "mainResourceId", "levelRequirement", "xpRequirement")
    SELECT m."new", m."name", rm."new", g."levelRequirement", g."xpRequirement"
    FROM "resourceGatheringGroup" g JOIN "group_map" m ON g."id" = m."old"
    JOIN "resource_map" rm ON g."mainResourceId" = rm."old"
    WHERE NOT EXISTS (SELECT 1 FROM "resourceGatheringGroup" x WHERE x."id" = m."new");
--> statement-breakpoint
CREATE TEMP TABLE "moved_resources" AS
    SELECT c."inventoryId", m."new" AS "resourceId", c."rarityId", SUM(c."quantity")::bigint AS "quantity"
    FROM "resourceCollection" c JOIN "resource_map" m ON c."resourceId" = m."old"
    GROUP BY c."inventoryId", m."new", c."rarityId";
--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" IN (SELECT "old" FROM "resource_map");
--> statement-breakpoint
INSERT INTO "resourceCollection" ("inventoryId", "resourceId", "rarityId", "quantity")
    SELECT "inventoryId", "resourceId", "rarityId", "quantity" FROM "moved_resources"
    ON CONFLICT ("inventoryId", "resourceId", "rarityId") DO UPDATE SET "quantity" = "resourceCollection"."quantity" + excluded."quantity";
--> statement-breakpoint
CREATE TEMP TABLE "moved_equipment" AS
    SELECT c."inventoryId", m."new" AS "equipmentId", c."rarityId", SUM(c."quantity")::bigint AS "quantity", MIN(c."createdAt") AS "createdAt"
    FROM "equipmentCollection" c JOIN "equipment_map" m ON c."equipmentId" = m."old"
    GROUP BY c."inventoryId", m."new", c."rarityId";
--> statement-breakpoint
DELETE FROM "equipmentCollection" WHERE "equipmentId" IN (SELECT "old" FROM "equipment_map");
--> statement-breakpoint
INSERT INTO "equipmentCollection" ("inventoryId", "equipmentId", "rarityId", "quantity", "createdAt")
    SELECT "inventoryId", "equipmentId", "rarityId", "quantity", "createdAt" FROM "moved_equipment"
    ON CONFLICT ("inventoryId", "equipmentId", "rarityId") DO UPDATE SET "quantity" = "equipmentCollection"."quantity" + excluded."quantity";
--> statement-breakpoint
UPDATE "equippedItem" t SET "equipmentId" = m."new" FROM "equipment_map" m WHERE t."equipmentId" = m."old";
--> statement-breakpoint
UPDATE "task" t SET "gatheringGroupId" = m."new" FROM "group_map" m WHERE t."gatheringGroupId" = m."old";
--> statement-breakpoint
UPDATE "task" t SET "recipeId" = m."new" FROM "recipe_map" m WHERE t."recipeId" = m."old";
--> statement-breakpoint
UPDATE "taskRecipeInput" t SET "resourceId" = m."new" FROM "resource_map" m WHERE t."resourceId" = m."old";
--> statement-breakpoint
UPDATE "marketListing" t SET "resourceId" = m."new" FROM "resource_map" m WHERE t."resourceId" = m."old";
--> statement-breakpoint
UPDATE "marketListing" t SET "equipmentId" = m."new" FROM "equipment_map" m WHERE t."equipmentId" = m."old";
--> statement-breakpoint
UPDATE "trades" t SET "resourceId" = m."new" FROM "resource_map" m WHERE t."resourceId" = m."old";
--> statement-breakpoint
UPDATE "trades" t SET "equipmentId" = m."new" FROM "equipment_map" m WHERE t."equipmentId" = m."old";
--> statement-breakpoint
DROP TABLE "moved_resources", "moved_equipment", "resource_map", "equipment_map", "recipe_map", "group_map";
