import { describe, expect, it } from "vitest";
import { bestGearChanges, bestGearForSlot, gearScore } from "../../src/gameData/equipment/bestGear.js";
import { EQUIPMENT, type EquipmentId } from "../../src/gameData/equipment/index.js";
import { SLOTS, type SlotId } from "../../src/gameData/equipment/slots.js";
import { RARITIES, type RarityId } from "../../src/gameData/rarities.js";
import type { EquipmentDef } from "../../src/gameData/types.js";
import type { EquippedItem, EquippedSlot } from "../../src/index.js";

const MAX_LEVEL = 99;

const gear = (id: EquipmentId, rarityId: RarityId): EquippedItem => {
    const def: EquipmentDef = EQUIPMENT[id];
    return {
        equipment: {
            id,
            name: def.name,
            categoryIds: def.categories,
            typeId: def.type,
            tier: def.tier,
            levelRequirement: def.levelRequirement,
            vendorPrice: def.vendorPrice,
        },
        rarity: { id: rarityId, ...RARITIES[rarityId] },
        stats: def.stats[rarityId]!,
    };
};

const slotWearing = (slotId: SlotId, equipped: EquippedItem | null = null): EquippedSlot => {
    const { name, category, equipmentType } = SLOTS[slotId];
    return { slot: { id: slotId, name, categoryId: category, equipmentTypeId: equipmentType }, equipped };
};

describe("bestGearForSlot", () => {
    it("prefers a strong lower tier over a weak higher tier", () => {
        const mythicalIron = gear("iron_pickaxe", "mythical");
        const owned = [gear("cobalt_pickaxe", "common"), mythicalIron];

        expect(bestGearForSlot(slotWearing("mining_main_hand"), owned, MAX_LEVEL)).toBe(mythicalIron);
    });

    it("does not let gathering points outweigh the other stats", () => {
        expect(gearScore(gear("iron_pickaxe", "rare"))).toBeGreaterThan(gearScore(gear("cobalt_pickaxe", "common")));
    });

    it("skips gear above the player's level", () => {
        const iron = gear("iron_pickaxe", "common");
        const owned = [gear("cobalt_pickaxe", "mythical"), iron];

        expect(bestGearForSlot(slotWearing("mining_main_hand"), owned, 1)).toBe(iron);
    });

    it("skips gear that does not fit the slot", () => {
        const owned = [gear("iron_axe", "mythical"), gear("iron_lantern", "mythical")];

        expect(bestGearForSlot(slotWearing("mining_main_hand"), owned, MAX_LEVEL)).toBeNull();
    });

    it("keeps what is worn when nothing owned is stronger", () => {
        const worn = slotWearing("mining_main_hand", gear("iron_pickaxe", "rare"));

        expect(bestGearForSlot(worn, [gear("iron_pickaxe", "rare"), gear("iron_pickaxe", "common")], MAX_LEVEL)).toBeNull();
    });

    it("fills an empty ring slot with the highest tier, then the rarest", () => {
        const rarestTopTier = gear("ruby_ring", "uncommon");
        const owned = [gear("quartz_ring", "mythical"), gear("ruby_ring", "common"), rarestTopTier];

        expect(bestGearForSlot(slotWearing("mining_jewelry_1"), owned, MAX_LEVEL)).toBe(rarestTopTier);
    });

    it("only swaps a worn ring for a stronger one with the same effect", () => {
        const worn = slotWearing("mining_jewelry_1", gear("quartz_ring", "common"));
        const strongerYield = gear("ruby_ring", "common");

        expect(bestGearForSlot(worn, [gear("kunzite_ring", "mythical")], MAX_LEVEL)).toBeNull();
        expect(bestGearForSlot(worn, [gear("kunzite_ring", "mythical"), strongerYield], MAX_LEVEL)).toBe(strongerYield);
    });
});

describe("bestGearChanges", () => {
    it("returns only the slots that improve", () => {
        const lantern = gear("iron_lantern", "common");
        const slots = [slotWearing("mining_main_hand", gear("iron_pickaxe", "rare")), slotWearing("mining_off_hand"), slotWearing("mining_head")];

        const changes = bestGearChanges(slots, [gear("iron_pickaxe", "common"), lantern], MAX_LEVEL);

        expect(changes).toEqual([{ slot: slots[1].slot, gear: lantern }]);
    });
});
