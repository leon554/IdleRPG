import { equipmentForSlot, SLOTS, type CategoryId, type SlotId } from "@idlerpg/shared";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { inventory } from "../../../src/db/schema.js";
import { equip, getEquipment, unequip, unequipGroup } from "../../../src/modules/equipment/equipment.service.js";
import { addEquipment, getInventory } from "../../../src/modules/inventory/inventory.service.js";
import { createTask } from "../../../src/modules/task/task.service.js";
import { createUser } from "../support/factories.js";

const RARITY = "common";
const ROTATION = ["basic_strike", "basic_strike", "basic_strike", "basic_strike"];
const TOOLS = ["mining_main_hand", "mining_off_hand"];
const CLOTHES = ["mining_head", "mining_torso", "mining_legs", "mining_hands", "mining_feet"];
const RING = "mining_jewelry_1";

const startingGear = (category: CategoryId) =>
    (Object.keys(SLOTS) as SlotId[])
        .filter((slotId) => SLOTS[slotId].category === category)
        .map((slotId) => ({
            slotId,
            equipmentId: equipmentForSlot({ equipmentTypeId: SLOTS[slotId].equipmentType, categoryId: category })[0],
            rarityId: RARITY,
        }));

const MINING_GEAR = startingGear("mining");

const createPlayerWearing = async (gear: ReturnType<typeof startingGear>) => {
    const player = await createUser();
    for (const item of gear) {
        await addEquipment(player.id, [{ equipmentId: item.equipmentId, rarityId: item.rarityId, amount: 1 }]);
        await equip(player.id, item);
    }
    return player;
};

const setMaxSpace = (userId: string, maxSpace: number) =>
    db.update(inventory).set({ maxSpace }).where(eq(inventory.userId, userId));

const equippedSlotIds = async (userId: string) =>
    (await getEquipment(userId)).filter(({ equipped }) => equipped !== null).map(({ slot }) => slot.id);

const heldEquipment = async (userId: string) =>
    Object.fromEntries((await getInventory(userId)).equipment.map((stack) => [stack.equipment.id, stack.quantity]));

const gearIn = (slotIds: string[]) =>
    Object.fromEntries(MINING_GEAR.filter(({ slotId }) => slotIds.includes(slotId)).map(({ equipmentId }) => [equipmentId, 1]));

describe("equipment", () => {
    let player: Awaited<ReturnType<typeof createUser>>;

    beforeEach(async () => {
        player = await createPlayerWearing(MINING_GEAR);
    });

    it.each([
        { group: "all", removed: [...TOOLS, ...CLOTHES, RING], kept: [] },
        { group: "clothes", removed: CLOTHES, kept: [...TOOLS, RING] },
        { group: "tools", removed: TOOLS, kept: [...CLOTHES, RING] },
    ] as const)("unequips $group and returns the gear to the inventory", async ({ group, removed, kept }) => {
        await unequipGroup(player.id, { categoryId: "mining", group });

        expect(await equippedSlotIds(player.id)).toEqual(kept);
        expect(await heldEquipment(player.id)).toEqual(gearIn([...removed]));
    });

    it("leaves other categories and other players alone", async () => {
        const other = await createPlayerWearing([...MINING_GEAR, ...startingGear("logging")]);

        await unequipGroup(other.id, { categoryId: "mining", group: "all" });

        expect(await equippedSlotIds(other.id)).toEqual(startingGear("logging").map(({ slotId }) => slotId));
        expect(await equippedSlotIds(player.id)).toHaveLength(MINING_GEAR.length);
    });

    it("changes nothing when only some of the gear fits", async () => {
        await setMaxSpace(player.id, MINING_GEAR.length - 1);

        await expect(unequipGroup(player.id, { categoryId: "mining", group: "all" })).rejects.toMatchObject({ code: "inventory_full" });

        expect(await equippedSlotIds(player.id)).toHaveLength(MINING_GEAR.length);
        expect(await heldEquipment(player.id)).toEqual({});
    });

    it("fits gear exactly into the remaining space", async () => {
        await setMaxSpace(player.id, MINING_GEAR.length);

        await unequipGroup(player.id, { categoryId: "mining", group: "all" });

        expect(await equippedSlotIds(player.id)).toEqual([]);
    });

    it("does nothing when the group is already empty", async () => {
        await unequipGroup(player.id, { categoryId: "mining", group: "tools" });
        await unequipGroup(player.id, { categoryId: "mining", group: "tools" });

        expect(await heldEquipment(player.id)).toEqual(gearIn(TOOLS));
    });

    it("is blocked only in the category with a running task", async () => {
        await createTask(player.id, { type: "gather", gatheringGroupId: "quartz_vein" }, ROTATION);

        await expect(unequipGroup(player.id, { categoryId: "mining", group: "all" })).rejects.toMatchObject({ code: "slot_locked_by_task" });
        await expect(unequipGroup(player.id, { categoryId: "logging", group: "all" })).resolves.toBeDefined();
        expect(await equippedSlotIds(player.id)).toHaveLength(MINING_GEAR.length);
    });

    it("unequips a single slot and rejects an empty one", async () => {
        await unequip(player.id, { slotId: RING });

        expect(await equippedSlotIds(player.id)).toEqual([...TOOLS, ...CLOTHES]);
        expect(await heldEquipment(player.id)).toEqual(gearIn([RING]));
        await expect(unequip(player.id, { slotId: RING })).rejects.toMatchObject({ code: "slot_empty" });
    });

    it("returns the previous item when swapping", async () => {
        const [mainHand] = MINING_GEAR;
        const swapper = await createUser({
            equipment: [{ equipmentId: mainHand.equipmentId, rarityId: RARITY, amount: 1 }, { equipmentId: mainHand.equipmentId, rarityId: "uncommon", amount: 1 }],
        });
        await equip(swapper.id, mainHand);

        await equip(swapper.id, { ...mainHand, rarityId: "uncommon" });

        const { equipment } = await getInventory(swapper.id);
        expect(equipment.map((stack) => [stack.rarity.id, stack.quantity])).toEqual([[RARITY, 1]]);
    });
});
