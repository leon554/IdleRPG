import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { db } from "../../../src/db/index.js";
import { quests } from "../../../src/db/schema.js";
import { getAllUserProgress } from "../../../src/modules/progress/progress.controller.js";
import { addXp } from "../../../src/modules/progress/progress.service.js";
import { countCompletedQuests } from "../../../src/modules/quest/quest.service.js";
import { createUser } from "../support/factories.js";

const addQuests = (userId: string, questIds: string[], claimedAt: Date | null) =>
    db.insert(quests).values(questIds.map((questId) => ({ userId, questId, claimedAt })));

describe("completed quests", () => {
    it("counts zero for a player with no quests", async () => {
        const player = await createUser();
        expect(await countCompletedQuests(player.id)).toBe(0);
    });

    it("counts claimed quests but not active or removed ones", async () => {
        const player = await createUser();
        await addQuests(player.id, ["first_swing", "fire_and_timber", "removed_quest"], new Date());
        await addQuests(player.id, ["first_pickaxe"], null);

        expect(await countCompletedQuests(player.id)).toBe(2);
    });

    it("does not count another player's quests", async () => {
        const player = await createUser();
        const other = await createUser();
        await addQuests(other.id, ["first_swing"], new Date());

        expect(await countCompletedQuests(player.id)).toBe(0);
    });

    it("is returned with the requested player's skills", async () => {
        const player = await createUser();
        await addXp(player.id, "mining", 10);
        await addQuests(player.id, ["first_swing"], new Date());

        const json = vi.fn();
        const res = { status: vi.fn().mockReturnThis(), json } as unknown as Response;
        await getAllUserProgress({ body: { userId: player.id } } as Request, res, vi.fn());

        expect(json).toHaveBeenCalledWith({
            progress: [expect.objectContaining({ categoryId: "mining", xp: 10 })],
            questsCompleted: 1,
        });
    });
});
