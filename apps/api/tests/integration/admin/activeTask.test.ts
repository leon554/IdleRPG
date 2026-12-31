import { describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { task } from "../../../src/db/schema.js";
import { getUserDetail } from "../../../src/modules/admin/admin.service.js";
import { createUser } from "../support/factories.js";

const STARTED_AT = new Date("2026-01-01T10:00:00.000Z");
const LAST_CLAIMED_AT = new Date("2026-01-01T11:00:00.000Z");
const TIMING = { startTime: STARTED_AT, lastClaimedAt: LAST_CLAIMED_AT, baseCycleMs: 8000 };

const activeTaskOf = async (userId: string) => (await getUserDetail(userId)).activeTask;

describe("admin player detail active task", () => {
    it("is null when the player has no task", async () => {
        const player = await createUser();

        expect(await activeTaskOf(player.id)).toBeNull();
    });

    it("describes a gathering task", async () => {
        const player = await createUser();
        await db.insert(task).values({ ...TIMING, userId: player.id, gatheringGroupId: "iron_vein", completedCount: 7 });

        expect(await activeTaskOf(player.id)).toEqual({
            type: "gathering",
            name: "Iron Vein",
            categoryName: "Mining",
            completedCount: 7,
            craftCount: null,
            startedAt: STARTED_AT.toISOString(),
            lastClaimedAt: LAST_CLAIMED_AT.toISOString(),
        });
    });

    it("describes a crafting task", async () => {
        const player = await createUser();
        await db.insert(task).values({ ...TIMING, userId: player.id, recipeId: "oak_coal", craftCount: 50, completedCount: 12 });

        expect(await activeTaskOf(player.id)).toEqual({
            type: "crafting",
            name: "Oak Coal",
            categoryName: "Woodworking",
            completedCount: 12,
            craftCount: 50,
            startedAt: STARTED_AT.toISOString(),
            lastClaimedAt: LAST_CLAIMED_AT.toISOString(),
        });
    });

    it("only reports the requested player's task", async () => {
        const idle = await createUser();
        const busy = await createUser();
        await db.insert(task).values({ ...TIMING, userId: busy.id, gatheringGroupId: "iron_vein" });

        expect(await activeTaskOf(idle.id)).toBeNull();
    });
});
