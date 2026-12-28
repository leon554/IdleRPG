import type { ClaimData } from "@idlerpg/shared";
import { describe, expect, it } from "vitest";
import { pushContentFor } from "../../src/modules/notification/notification.push.js";

const claim: ClaimData = {
    cyclesClaimed: 20,
    successfulCycles: 20,
    items: [],
    nextCycleAt: new Date(0),
    taskEnded: true,
    xp: 1500,
    overCapacity: false,
};

const craftBody = (completedCount: number, craftCount: number) =>
    pushContentFor("craft_finished", { ...claim, recipeName: "Iron Bar", completedCount, craftCount }).body;

describe("task push content", () => {
    it("says a craft run is done", () => {
        expect(craftBody(20, 20)).toBe("All 20 Iron Bar crafts are done and in your inventory");
        expect(craftBody(1, 1)).toBe("Your Iron Bar craft is done and in your inventory");
    });

    it("says when the materials ran out", () => {
        expect(craftBody(12, 20)).toBe("Made 12 of 20 Iron Bar crafts before the materials ran out");
    });

    it("says an expired task was stopped and already collected", () => {
        expect(pushContentFor("task_expired", claim)).toMatchObject({
            title: "Task stopped",
            body: "Your task stopped after 48 hours away. Everything it earned was collected, including 1,500 XP",
        });
    });
});
