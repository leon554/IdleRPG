import { describe, expect, it } from "vitest";
import { CATEGORIES, EQUIPMENT, itemFitsSkill, itemKind, RESOURCES, type CategoryId, type EquipmentId, type ResourceId } from "../../src/index.js";

const resource = (id: ResourceId) => ({ type: "resource", id }) as const;
const equipment = (id: EquipmentId) => ({ type: "equipment", id }) as const;

const SKILLS = Object.keys(CATEGORIES) as CategoryId[];
const skillsOf = (item: Parameters<typeof itemFitsSkill>[0]) => SKILLS.filter((skill) => itemFitsSkill(item, skill));

describe("itemKind", () => {
    it("classifies every item in the game", () => {
        const resources = (Object.keys(RESOURCES) as ResourceId[]).map(resource);
        const gear = (Object.keys(EQUIPMENT) as EquipmentId[]).map(equipment);

        expect(resources.every((item) => itemKind(item) === "material")).toBe(true);
        expect(gear.filter((item) => !["tool", "armour", "jewelry"].includes(itemKind(item) ?? ""))).toEqual([]);
    });

    it.each([
        [equipment("cobalt_pickaxe"), "tool"],
        [equipment("cobalt_lantern"), "tool"],
        [equipment("jute_shirt"), "armour"],
        [equipment("rough_leather_boots"), "armour"],
        [equipment("ruby_ring"), "jewelry"],
    ])("classifies $id as $1", (item, kind) => {
        expect(itemKind(item)).toBe(kind);
    });

    it("returns null for an unknown item", () => {
        expect(itemKind({ type: "equipment", id: "missing" })).toBeNull();
        expect(itemKind({ type: "resource", id: "missing" })).toBeNull();
    });
});

describe("itemFitsSkill", () => {
    it("matches materials to the skill that produces them", () => {
        expect(skillsOf(resource("iron"))).toEqual(["mining"]);
        expect(skillsOf(resource("iron_bar"))).toEqual(["smithing"]);
    });

    it("matches a tool to every skill that uses it", () => {
        expect(skillsOf(equipment("iron_pickaxe"))).toEqual(["mining"]);
        expect(skillsOf(equipment("iron_hammer"))).toEqual(["smithing", "tooling", "jewelcrafting"]);
    });

    it("matches rings and boots to every skill", () => {
        expect(skillsOf(equipment("ruby_ring"))).toEqual(SKILLS);
        expect(skillsOf(equipment("rough_leather_boots"))).toEqual(SKILLS);
    });

    it("never matches an unknown item", () => {
        expect(skillsOf({ type: "equipment", id: "missing" })).toEqual([]);
    });
});
