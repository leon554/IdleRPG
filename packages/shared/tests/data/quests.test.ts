import { describe, expect, it } from "vitest";
import { CATEGORIES, type CategoryId } from "../../src/gameData/categories.js";
import { EQUIPMENT } from "../../src/gameData/equipment/index.js";
import { GATHERING_GROUPS } from "../../src/gameData/gathering.js";
import { MAX_LEVEL } from "../../src/gameData/progression.js";
import { QUEST_TRACK_IDS, TRACK_QUEST_IDS } from "../../src/gameData/questData.js";
import { QUESTS } from "../../src/gameData/quests.js";
import { RECIPES } from "../../src/gameData/recipes.js";
import type { RarityId } from "../../src/gameData/rarities.js";

const quests = Object.values(QUESTS);
const trackIds = QUEST_TRACK_IDS.flatMap((track) => TRACK_QUEST_IDS[track]);
const craftable = new Set<string>(Object.values(RECIPES).map((r) => ("resource" in r.output ? r.output.resource : r.output.equipment)));
const gatherable = new Set<string>(Object.values(GATHERING_GROUPS).flatMap((g) => [g.mainResource, ...Object.keys(g.secondary)]));
const equipmentExistsIn = (equipmentId: keyof typeof EQUIPMENT, rarityId: RarityId) => EQUIPMENT[equipmentId].stats[rarityId] !== undefined;

describe("quest ids", () => {
    it("are unique across all tracks", () => {
        expect(new Set(trackIds).size).toBe(trackIds.length);
    });

    it("all end up in QUESTS", () => {
        expect(Object.keys(QUESTS).sort()).toEqual([...trackIds].sort());
    });

    it("match the key they are stored under", () => {
        for (const [id, quest] of Object.entries(QUESTS)) expect(quest.id).toBe(id);
    });
});

describe("quest chains", () => {
    const [firstTrack] = QUEST_TRACK_IDS;
    const firstQuest = TRACK_QUEST_IDS[firstTrack][0];
    const prerequisites = (questId: keyof typeof QUESTS) =>
        (QUESTS[questId].requirments ?? []).flatMap((r) => (r.requirment.type === "quest" ? [r.requirment.questId] : []));

    it("start with a quest that has no requirements", () => {
        expect(QUESTS[firstQuest].requirments ?? []).toEqual([]);
    });

    it.each(QUEST_TRACK_IDS)("unlock each %s quest after the one before it", (track) => {
        const ids = TRACK_QUEST_IDS[track];
        ids.slice(1).forEach((id, i) => expect(prerequisites(id)).toEqual([ids[i]]));
    });

    it.each([
        ["outfitter", firstQuest],
        ["jeweler", "first_ring"],
    ] as const)("start the %s track after %s", (track, prerequisite) => {
        expect(prerequisites(TRACK_QUEST_IDS[track][0])).toEqual([prerequisite]);
    });

    it("can reach every quest from the first one", () => {
        const reached = new Set<string>([firstQuest]);
        let grew = true;
        while (grew) {
            grew = false;
            for (const quest of quests) {
                if (reached.has(quest.id)) continue;
                const needs = prerequisites(quest.id);
                if (needs.length > 0 && needs.every((id) => reached.has(id))) {
                    reached.add(quest.id);
                    grew = true;
                }
            }
        }
        expect(quests.filter((q) => !reached.has(q.id)).map((q) => q.id)).toEqual([]);
    });
});

describe("quest steps", () => {
    it("have at least one step", () => {
        expect(quests.filter((q) => q.steps.length === 0).map((q) => q.id)).toEqual([]);
    });

    it("have unique step ids within each quest", () => {
        expect(quests.filter((q) => new Set(q.steps.map((s) => s.id)).size !== q.steps.length).map((q) => q.id)).toEqual([]);
    });

    it("only ask for positive amounts and reachable levels", () => {
        const problems = quests.flatMap((q) =>
            q.steps.flatMap(({ objective: o }) => {
                if (o.type === "level") return o.level >= 1 && o.level <= MAX_LEVEL ? [] : [`${q.id}: level ${o.level}`];
                return o.amount > 0 ? [] : [`${q.id}: amount ${o.amount}`];
            }),
        );
        expect(problems).toEqual([]);
    });

    it("only ask to gather resources that can be gathered", () => {
        const problems = quests.flatMap((q) =>
            q.steps.flatMap(({ objective: o }) => (o.type === "gather" && !gatherable.has(o.resourceId) ? [`${q.id}: ${o.resourceId}`] : [])),
        );
        expect(problems).toEqual([]);
    });

    it("only ask to craft items that have a recipe", () => {
        const problems = quests.flatMap((q) =>
            q.steps.flatMap(({ objective: o }) => {
                if (o.type !== "craft") return [];
                const id = o.itemType === "resource" ? o.resourceId : o.equipmentId;
                return craftable.has(id) ? [] : [`${q.id}: ${id}`];
            }),
        );
        expect(problems).toEqual([]);
    });

    it("only ask for equipment in rarities that exist", () => {
        const problems = quests.flatMap((q) =>
            q.steps.flatMap(({ objective: o }) => {
                if (o.type !== "equip" && !(o.type === "craft" && o.itemType === "equipment")) return [];
                if (!o.rarityId) return [];
                return equipmentExistsIn(o.equipmentId, o.rarityId) ? [] : [`${q.id}: ${o.rarityId} ${o.equipmentId}`];
            }),
        );
        expect(problems).toEqual([]);
    });
});

describe("quest rewards", () => {
    it("give every skill the same amount of xp to within 0.1%", () => {
        const xpFor = (categoryId: CategoryId) =>
            quests.flatMap((q) => q.rewards).reduce((sum, r) => sum + (r.type === "xp" && r.categoryId === categoryId ? r.amount : 0), 0);
        const reference = xpFor("tailoring");
        const uneven = (Object.keys(CATEGORIES) as CategoryId[]).filter((id) => Math.abs(xpFor(id) / reference - 1) > 0.001);
        expect(uneven).toEqual([]);
    });

    it("give at least one reward", () => {
        expect(quests.filter((q) => q.rewards.length === 0).map((q) => q.id)).toEqual([]);
    });

    it("only give positive amounts", () => {
        const problems = quests.flatMap((q) => q.rewards.flatMap((r) => (r.amount > 0 ? [] : [`${q.id}: ${r.type} ${r.amount}`])));
        expect(problems).toEqual([]);
    });

    it("only give equipment in rarities that exist", () => {
        const problems = quests.flatMap((q) =>
            q.rewards.flatMap((r) =>
                r.type === "equipment" && !equipmentExistsIn(r.equipmentId, r.rarityId) ? [`${q.id}: ${r.rarityId} ${r.equipmentId}`] : [],
            ),
        );
        expect(problems).toEqual([]);
    });
});
