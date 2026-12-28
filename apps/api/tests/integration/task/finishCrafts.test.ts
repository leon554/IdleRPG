import type { NotificationPayloads, TaskTarget } from "@idlerpg/shared";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { notification, task } from "../../../src/db/schema.js";
import { getInventory } from "../../../src/modules/inventory/inventory.service.js";
import { createTask, finishCompletedCrafts } from "../../../src/modules/task/task.service.js";
import { createUser } from "../support/factories.js";

const ROTATION = ["basic_strike", "basic_strike", "basic_strike", "basic_strike"];
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

const cutQuartz = (craftCount: number): TaskTarget => ({
    type: "craft",
    recipeId: "cut_quartz",
    craftCount,
    inputs: [{ resourceId: "quartz", rarityId: "common" }],
});

const playerWithQuartz = (amount: number) =>
    createUser({ resources: [{ resourceId: "quartz", rarityId: "common", amount }] });

const setLastClaimed = (userId: string, msAgo: number) =>
    db.update(task).set({ lastClaimedAt: new Date(Date.now() - msAgo) }).where(eq(task.userId, userId));

const taskOf = async (userId: string) => (await db.select().from(task).where(eq(task.userId, userId)))[0];

const craftNotes = async (userId: string) =>
    (await db.select().from(notification).where(eq(notification.recipientId, userId)))
        .filter((n) => n.type === "craft_finished")
        .map((n) => n.payload as NotificationPayloads["craft_finished"]);

const cutQuartzOwned = async (userId: string) =>
    (await getInventory(userId)).resources.filter((s) => s.resource.id === "cut_quartz").reduce((sum, s) => sum + s.quantity, 0);

describe("finishCompletedCrafts", () => {
    it("collects a finished craft and notifies the player once", async () => {
        const player = await playerWithQuartz(20);
        await createTask(player.id, cutQuartz(10), ROTATION);
        await setLastClaimed(player.id, HOUR_MS);

        expect(await finishCompletedCrafts()).toBe(1);
        expect(await finishCompletedCrafts()).toBe(0);

        expect(await taskOf(player.id)).toBeUndefined();
        expect(await cutQuartzOwned(player.id)).toBe(10);
        const notes = await craftNotes(player.id);
        expect(notes).toHaveLength(1);
        expect(notes[0]).toMatchObject({ completedCount: 10, craftCount: 10, successfulCycles: 10 });
    });

    it("counts crafts claimed earlier in the run", async () => {
        const player = await playerWithQuartz(12);
        await createTask(player.id, cutQuartz(6), ROTATION);
        await db.update(task).set({ completedCount: 4 }).where(eq(task.userId, player.id));
        await setLastClaimed(player.id, HOUR_MS);

        await finishCompletedCrafts();

        expect((await craftNotes(player.id))[0]).toMatchObject({ completedCount: 6, craftCount: 6, successfulCycles: 2 });
    });

    it("leaves a craft that is still running", async () => {
        const player = await playerWithQuartz(20);
        await createTask(player.id, cutQuartz(10), ROTATION);
        const { cycleMs } = await taskOf(player.id);
        await setLastClaimed(player.id, cycleMs * 5);

        expect(await finishCompletedCrafts()).toBe(0);
        expect(await taskOf(player.id)).toMatchObject({ completedCount: 0 });
        expect(await craftNotes(player.id)).toEqual([]);
    });

    it("gives an open app a minute to claim the last craft itself", async () => {
        const player = await playerWithQuartz(20);
        await createTask(player.id, cutQuartz(10), ROTATION);
        const { cycleMs } = await taskOf(player.id);
        await setLastClaimed(player.id, cycleMs * 10 + MINUTE_MS / 2);

        expect(await finishCompletedCrafts()).toBe(0);
        expect(await taskOf(player.id)).toBeDefined();
    });

    it("ignores gathering tasks", async () => {
        const player = await createUser();
        await createTask(player.id, { type: "gather", gatheringGroupId: "quartz_vein" }, ROTATION);
        await setLastClaimed(player.id, HOUR_MS);

        expect(await finishCompletedCrafts()).toBe(0);
        expect(await taskOf(player.id)).toBeDefined();
    });
});
