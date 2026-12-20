import { describe, expect, it } from "vitest";
import { EQUIPMENT, equipmentForSlot } from "../../src/gameData/equipment/index.js";
import { equipmentFitsCategory, equipmentFitsSlot, SLOTS } from "../../src/gameData/equipment/slots.js";

describe("equipmentFitsCategory", () => {
    it("fits every category when it lists none", () => {
        expect(equipmentFitsCategory([], "mining")).toBe(true);
    });

    it("fits only the categories it lists", () => {
        expect(equipmentFitsCategory(["mining", "smithing"], "smithing")).toBe(true);
        expect(equipmentFitsCategory(["mining"], "logging")).toBe(false);
    });
});

describe("equipmentFitsSlot", () => {
    const slot = { equipmentTypeId: "ring", categoryId: "mining" };

    it("fits when type and category match", () => {
        expect(equipmentFitsSlot({ typeId: "ring", categoryIds: ["mining"] }, slot)).toBe(true);
        expect(equipmentFitsSlot({ typeId: "ring", categoryIds: [] }, slot)).toBe(true);
    });

    it("does not fit a different type", () => {
        expect(equipmentFitsSlot({ typeId: "pickaxe", categoryIds: [] }, slot)).toBe(false);
    });

    it("does not fit a category it is not made for", () => {
        expect(equipmentFitsSlot({ typeId: "ring", categoryIds: ["logging"] }, slot)).toBe(false);
    });
});

describe("equipmentForSlot", () => {
    const slots = Object.values(SLOTS).map((s) => ({ equipmentTypeId: s.equipmentType, categoryId: s.category }));

    it("only returns equipment that fits the slot", () => {
        for (const slot of slots) {
            for (const id of equipmentForSlot(slot)) {
                expect(equipmentFitsSlot({ typeId: EQUIPMENT[id].type, categoryIds: EQUIPMENT[id].categories }, slot)).toBe(true);
            }
        }
    });

    it("sorts equipment from lowest to highest tier", () => {
        for (const slot of slots) {
            const tiers = equipmentForSlot(slot).map((id) => EQUIPMENT[id].tier);
            expect(tiers).toEqual([...tiers].sort((a, b) => a - b));
        }
    });
});
