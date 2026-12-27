import { calculateCraftXp, CATEGORIES, type TaskTarget } from "@idlerpg/shared";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { quests, task, taskRecipeInput } from "../../../src/db/schema.js";
import { getInventory } from "../../../src/modules/inventory/inventory.service.js";
import { claimQuest, getQuests, recordEvents } from "../../../src/modules/quest/quest.service.js";
import { claimTask, createTask } from "../../../src/modules/task/task.service.js";
import { createUser } from "../support/factories.js";

const ROTATION = ["basic_strike", "basic_strike", "basic_strike", "basic_strike"];
const HOUR_MS = 60 * 60 * 1000;

const common = (resourceId: string, amount: number) => ({ resourceId, rarityId: "common", amount });

const craftTarget = (recipeId: string, craftCount: number, inputs: string[]): TaskTarget => ({
    type: "craft",
    recipeId,
    craftCount,
    inputs: inputs.map((resourceId) => ({ resourceId, rarityId: "common" })),
});

const runForAnHour = async (userId: string, target: TaskTarget) => {
    await createTask(userId, target, ROTATION);
    await db.update(task).set({ lastClaimedAt: new Date(Date.now() - HOUR_MS) }).where(eq(task.userId, userId));
    return claimTask(userId);
};

const amountOf = async (userId: string, resourceId: string) =>
    (await getInventory(userId)).resources.filter((s) => s.resource.id === resourceId).reduce((sum, s) => sum + s.quantity, 0);

const activeQuestIds = async (userId: string) => (await getQuests(userId)).quests.map((q) => q.questId);

const claimedQuests = (userId: string, questIds: string[]) =>
    db.insert(quests).values(questIds.map((questId) => ({ userId, questId, claimedAt: new Date() })));

describe("jewelcrafting", () => {
    it("mines gems as the main drop of a gem vein", async () => {
        const player = await createUser();

        const claim = await runForAnHour(player.id, { type: "gather", gatheringGroupId: "quartz_vein" });

        expect(claim.successfulCycles).toBeGreaterThan(0);
        expect(await amountOf(player.id, "quartz")).toBeGreaterThanOrEqual(claim.successfulCycles);
    });

    it("cuts two gems into one cut gem", async () => {
        const player = await createUser({ resources: [common("quartz", 20)] });

        const claim = await runForAnHour(player.id, craftTarget("cut_quartz", 10, ["quartz"]));

        expect(claim.successfulCycles).toBe(10);
        expect(claim.xp).toBeGreaterThanOrEqual(calculateCraftXp(CATEGORIES.jewelcrafting.xpRate, 1, 2, 1, 10));
        expect(await amountOf(player.id, "quartz")).toBe(0);
        expect(await amountOf(player.id, "cut_quartz")).toBe(10);
    });

    it("makes a ring from a bar and a cut gem", async () => {
        const player = await createUser({ resources: [common("iron_bar", 1), common("cut_quartz", 1)] });

        await runForAnHour(player.id, craftTarget("quartz_ring", 1, ["iron_bar", "cut_quartz"]));

        const { equipment, resources } = await getInventory(player.id);
        expect(equipment.map((s) => s.equipment.id)).toEqual(["quartz_ring"]);
        expect(resources).toEqual([]);
    });

    it("keeps the materials of a ring task started with the old recipe", async () => {
        const player = await createUser({ resources: [common("iron_bar", 5), common("cut_quartz", 5), common("quartz", 5)] });
        await createTask(player.id, craftTarget("quartz_ring", 5, ["iron_bar", "cut_quartz"]), ROTATION);
        await db.update(taskRecipeInput).set({ resourceId: "quartz" }).where(eq(taskRecipeInput.resourceId, "cut_quartz"));
        await db.update(task).set({ lastClaimedAt: new Date(Date.now() - HOUR_MS) }).where(eq(task.userId, player.id));

        const claim = await claimTask(player.id);

        expect(claim).toMatchObject({ successfulCycles: 0, taskEnded: true, xp: 0 });
        expect(await amountOf(player.id, "iron_bar")).toBe(5);
        expect(await amountOf(player.id, "quartz")).toBe(5);
    });
});

describe("jeweler quests", () => {
    it("stay locked for a new player", async () => {
        const player = await createUser();

        expect(await activeQuestIds(player.id)).toEqual(["first_swing"]);
    });

    it("unlock for a player who already claimed First Ring without reopening old quests", async () => {
        const player = await createUser();
        const done = ["first_swing", "forager_and_hunter", "needle_and_hide", "rough_outfit", "first_ring"];
        await claimedQuests(player.id, done);

        const active = await activeQuestIds(player.id);

        expect(active).toContain("jeweler_first_cut");
        expect(active.filter((id) => done.includes(id))).toEqual([]);
    });

    it("unlock the next quest and pay jewelcrafting xp when claimed", async () => {
        const player = await createUser();
        await claimedQuests(player.id, ["first_swing", "forager_and_hunter", "needle_and_hide", "rough_outfit", "first_ring"]);
        await getQuests(player.id);
        await recordEvents(player.id, [
            { type: "gather", resourceId: "quartz", rarityId: "common", amount: 10 },
            { type: "craft", itemType: "resource", resourceId: "cut_quartz", rarityId: "common", amount: 5 },
        ]);

        await claimQuest(player.id, "jeweler_first_cut");

        const { quests: active, userProgress } = await getQuests(player.id);
        expect(active.map((q) => q.questId)).toContain("jeweler_5");
        expect(userProgress["x:jewelcrafting"]).toBe(735);
    });
});
