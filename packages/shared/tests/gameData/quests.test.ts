import { describe, expect, it } from "vitest";
import { xpForLevel } from "../../src/gameData/progression.js";
import { completedQuestCount, QUEST_COUNT, QUESTS, QuestUtils, type Quest, type QuestCounters, type QuestEvent } from "../../src/gameData/quests.js";
import { RARITY_LIST } from "../../src/gameData/rarities.js";

const gatherIron = (amount: number, rarityId?: "common" | "rare"): QuestEvent =>
    ({ type: "gather", resourceId: "iron", amount, ...(rarityId && { rarityId }) });

const miningLevel = (level: number): QuestEvent => ({ type: "level", categoryId: "mining", level });

const questWith = (steps: QuestEvent[]): Quest => ({
    ...QUESTS.first_swing,
    steps: steps.map((objective, i) => ({ id: `step_${i}`, name: `Step ${i}`, objective })),
});

describe("generateQuestEventKey", () => {
    it.each<[string, QuestEvent, string]>([
        ["gather with rarity", { type: "gather", resourceId: "iron", amount: 1, rarityId: "rare" }, "g:iron:rare"],
        ["gather any rarity", { type: "gather", resourceId: "iron", amount: 1 }, "g:iron:*"],
        ["craft a resource", { type: "craft", itemType: "resource", resourceId: "iron_bar", amount: 1 }, "c:iron_bar:*"],
        ["craft equipment", { type: "craft", itemType: "equipment", equipmentId: "iron_pickaxe", amount: 1, rarityId: "common" }, "c:iron_pickaxe:common"],
        ["equip", { type: "equip", equipmentId: "iron_pickaxe", amount: 1 }, "e:iron_pickaxe:*"],
        ["xp", { type: "xp", categoryId: "mining", amount: 10 }, "x:mining"],
        ["level", { type: "level", categoryId: "mining", level: 5 }, "x:mining"],
        ["quest", { type: "quest", questId: "first_swing", amount: 1 }, "q:first_swing"],
    ])("builds the key for %s", (_, event, key) => {
        expect(QuestUtils.generateQuestEventKey(event)).toBe(key);
    });
});

describe("getProgress", () => {
    const progress: QuestCounters = { "g:iron:common": 3, "g:iron:rare": 2, "g:pine_log:common": 10 };

    it("counts every rarity when the step has no rarity", () => {
        expect(QuestUtils.getProgress(gatherIron(10), progress)).toEqual({ kind: "count", current: 5, target: 10 });
    });

    it("counts only the matching rarity when the step has one", () => {
        expect(QuestUtils.getProgress(gatherIron(10, "rare"), progress)).toEqual({ kind: "count", current: 2, target: 10 });
    });

    it("ignores progress made before the quest started", () => {
        const baseline: QuestCounters = { "g:iron:common": 1, "g:iron:rare": 2 };
        expect(QuestUtils.getProgress(gatherIron(10), progress, baseline).current).toBe(2);
    });

    it("counts zero for items never gathered", () => {
        expect(QuestUtils.getProgress(gatherIron(10), {}).current).toBe(0);
    });

    it("turns xp into a level for level steps", () => {
        expect(QuestUtils.getProgress(miningLevel(5), { "x:mining": xpForLevel(5) })).toEqual({ kind: "level", current: 5, target: 5 });
        expect(QuestUtils.getProgress(miningLevel(5), { "x:mining": xpForLevel(5) - 1 }).current).toBe(4);
    });

    it("uses total xp for level steps, not xp since the quest started", () => {
        const xp: QuestCounters = { "x:mining": xpForLevel(5) };
        expect(QuestUtils.getProgress(miningLevel(5), xp, xp).current).toBe(5);
    });
});

describe("isStepComplete", () => {
    it("is complete once current reaches the target", () => {
        expect(QuestUtils.isStepComplete({ kind: "count", current: 9, target: 10 })).toBe(false);
        expect(QuestUtils.isStepComplete({ kind: "count", current: 10, target: 10 })).toBe(true);
        expect(QuestUtils.isStepComplete({ kind: "level", current: 12, target: 10 })).toBe(true);
    });
});

describe("parseQuestWriteEvent", () => {
    it("writes gather, craft and equip events that have a rarity", () => {
        expect(QuestUtils.parseQuestWriteEvent(gatherIron(4, "rare"))).toEqual({ action: "write", key: "g:iron:rare", amount: 4 });
        expect(QuestUtils.parseQuestWriteEvent({ type: "equip", equipmentId: "iron_pickaxe", amount: 1, rarityId: "common" }))
            .toEqual({ action: "write", key: "e:iron_pickaxe:common", amount: 1 });
    });

    it("skips events without a rarity", () => {
        expect(QuestUtils.parseQuestWriteEvent(gatherIron(4))).toEqual({ action: "no-action" });
    });

    it("skips xp, level and quest events", () => {
        expect(QuestUtils.parseQuestWriteEvent({ type: "xp", categoryId: "mining", amount: 10 })).toEqual({ action: "no-action" });
        expect(QuestUtils.parseQuestWriteEvent(miningLevel(5))).toEqual({ action: "no-action" });
        expect(QuestUtils.parseQuestWriteEvent({ type: "quest", questId: "first_swing", amount: 1 })).toEqual({ action: "no-action" });
    });

    it("parses a list of events in order", () => {
        expect(QuestUtils.parseQuestWriteEvents([gatherIron(1, "common"), gatherIron(1)])).toEqual([
            { action: "write", key: "g:iron:common", amount: 1 },
            { action: "no-action" },
        ]);
    });
});

describe("questBaseline", () => {
    it("records current counts for every rarity of each counted step", () => {
        const baseline = QuestUtils.questBaseline(questWith([gatherIron(10)]), { "g:iron:rare": 4 });

        expect(Object.keys(baseline).sort()).toEqual(RARITY_LIST.map((r) => `g:iron:${r.id}`).sort());
        expect(baseline["g:iron:rare"]).toBe(4);
        expect(baseline["g:iron:common"]).toBe(0);
    });

    it("leaves out level steps", () => {
        const baseline = QuestUtils.questBaseline(questWith([miningLevel(5)]), { "x:mining": 500 });
        expect(baseline).toEqual({});
    });

    it("makes a fresh quest start at zero progress", () => {
        const quest = questWith([gatherIron(10), gatherIron(5, "rare")]);
        const progress: QuestCounters = { "g:iron:common": 7, "g:iron:rare": 3 };
        const baseline = QuestUtils.questBaseline(quest, progress);

        for (const step of quest.steps) expect(QuestUtils.getStepProgress(step, progress, baseline).current).toBe(0);
    });
});

describe("requirmentsMet", () => {
    it("is met with no requirements", () => {
        expect(QuestUtils.requirmentsMet([], {})).toBe(true);
    });

    it("needs the previous quest to be claimed", () => {
        const requirement: QuestEvent = { type: "quest", questId: "first_swing", amount: 1 };
        expect(QuestUtils.requirmentsMet([requirement], {})).toBe(false);
        expect(QuestUtils.requirmentsMet([requirement], { "q:first_swing": 1 })).toBe(true);
    });

    it("needs every requirement", () => {
        const requirements: QuestEvent[] = [{ type: "quest", questId: "first_swing", amount: 1 }, miningLevel(5)];
        expect(QuestUtils.requirmentsMet(requirements, { "q:first_swing": 1 })).toBe(false);
        expect(QuestUtils.requirmentsMet(requirements, { "q:first_swing": 1, "x:mining": xpForLevel(5) })).toBe(true);
    });
});

describe("objectivesMet", () => {
    const objectives = [gatherIron(5), miningLevel(5)];

    it("needs every objective done since the quest started", () => {
        const baseline: QuestCounters = { "g:iron:common": 10 };
        expect(QuestUtils.objectivesMet(objectives, { "g:iron:common": 14, "x:mining": xpForLevel(5) }, baseline)).toBe(false);
        expect(QuestUtils.objectivesMet(objectives, { "g:iron:common": 15, "x:mining": xpForLevel(5) }, baseline)).toBe(true);
    });

    it("is not met when only some objectives are done", () => {
        expect(QuestUtils.objectivesMet(objectives, { "g:iron:common": 5 }, {})).toBe(false);
    });
});

describe("completedQuestCount", () => {
    const claimed = (questIds: string[]): QuestCounters => Object.fromEntries(questIds.map((id) => [`q:${id}`, 1]));

    it("counts zero when no quest is claimed", () => {
        expect(completedQuestCount({})).toBe(0);
    });

    it("counts only claimed quests among other counters", () => {
        expect(completedQuestCount({ ...claimed(["first_swing", "fire_and_timber"]), "g:iron:common": 5, "x:mining": 100 })).toBe(2);
    });

    it("reaches the total when every quest is claimed", () => {
        expect(completedQuestCount(claimed(Object.keys(QUESTS)))).toBe(QUEST_COUNT);
    });

    it("ignores quests that no longer exist", () => {
        expect(completedQuestCount(claimed(["first_swing", "removed_quest"]))).toBe(1);
    });
});
