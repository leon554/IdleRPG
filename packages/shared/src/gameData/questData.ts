import { CATEGORIES, type CategoryId } from "./categories.js";
import { EQUIPMENT, type EquipmentId } from "./equipment/index.js";
import { RARITIES, type RarityId } from "./rarities.js";
import { RECIPES } from "./recipes.js";
import { RESOURCES, type ResourceId } from "./resources.js";
import type { Quest, QuestReward, QuestStep } from "./quests.js";

type DefStep = QuestStep<never>;
type QuestEntry<Id extends string = string> = { id: Id; name: string; description: string; steps: DefStep[]; rewards: QuestReward[] };
type ItemId = ResourceId | EquipmentId;

const GATHER_VERBS: Partial<Record<CategoryId, string>> = { mining: "Mine", logging: "Chop", foraging: "Gather", hunting: "Hunt" };
const CRAFT_VERBS: Partial<Record<CategoryId, string>> = { smithing: "Smith", woodworking: "Saw", tailoring: "Weave", leatherworking: "Tan" };
const COUNTABLE = /(Bar|Log|Hide|Pickaxe|Axe|Hammer|Saw|Lantern|Hook|Ring|Sickle|Spear|Needle|Tongs|Chisel|File|Thimble|Awl|Shears)$/;

const isResource = (id: ItemId): id is ResourceId => Object.hasOwn(RESOURCES, id);
const itemName = (id: ItemId) => (isResource(id) ? RESOURCES[id].itemName : EQUIPMENT[id].name);
const formatAmount = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const plural = (name: string, amount: number) => (amount !== 1 && COUNTABLE.test(name) ? `${name}s` : name);
const withArticle = (phrase: string) => `${/^[AEIOU]/.test(phrase) ? "an" : "a"} ${phrase}`;

const describeItem = (id: ItemId, amount: number, rarityId: RarityId | undefined, articleForOne: boolean) => {
    const phrase = `${rarityId ? `${RARITIES[rarityId].name} ` : ""}${plural(itemName(id), amount)}`;
    if (amount === 1 && articleForOne) return phrase.endsWith("s") ? phrase : withArticle(phrase);
    return `${formatAmount(amount)} ${phrase}`;
};

const craftVerb = (id: ItemId) => {
    if (id === "coal") return "Burn";
    const recipe = Object.values(RECIPES).find((r) => ("resource" in r.output ? r.output.resource : r.output.equipment) === id);
    return (recipe && CRAFT_VERBS[recipe.category]) ?? "Craft";
};

const level = (categoryId: CategoryId, target: number): DefStep => ({
    id: `${categoryId}_${target}`,
    name: `Reach ${CATEGORIES[categoryId].name} Lv ${target}`,
    objective: { type: "level", categoryId, level: target },
});

const gather = (resourceId: ResourceId, amount: number, rarityId?: RarityId): DefStep => ({
    id: `gather_${rarityId ?? "any"}_${resourceId}`,
    name: `${GATHER_VERBS[RESOURCES[resourceId].category]} ${describeItem(resourceId, amount, rarityId, false)}`,
    objective: { type: "gather", resourceId, amount, ...(rarityId && { rarityId }) },
});

const craft = (id: ItemId, amount: number, rarityId?: RarityId): DefStep => ({
    id: `craft_${rarityId ?? "any"}_${id}`,
    name: `${craftVerb(id)} ${describeItem(id, amount, rarityId, !isResource(id))}`,
    objective: isResource(id)
        ? { type: "craft", itemType: "resource", resourceId: id, amount, ...(rarityId && { rarityId }) }
        : { type: "craft", itemType: "equipment", equipmentId: id, amount, ...(rarityId && { rarityId }) },
});

const equip = (equipmentId: EquipmentId, rarityId?: RarityId): DefStep => ({
    id: `equip_${rarityId ?? "any"}_${equipmentId}`,
    name: `Equip ${describeItem(equipmentId, 1, rarityId, true)}`,
    objective: { type: "equip", equipmentId, amount: 1, ...(rarityId && { rarityId }) },
});

const gold = (amount: number): QuestReward => ({ type: "gold", amount });

const xp = (categoryId: CategoryId, amount: number): QuestReward => ({ type: "xp", categoryId, amount });

const item = (id: ItemId, rarityId: RarityId, amount = 1): QuestReward =>
    isResource(id) ? { type: "resource", resourceId: id, rarityId, amount } : { type: "equipment", equipmentId: id, rarityId, amount };

const autoDescription = ([first, second]: DefStep[]) => {
    if (first.objective.type !== "level" || !second) return `${first.name}.`;
    const task = second.name.charAt(0).toLowerCase() + second.name.slice(1);
    return `Train ${CATEGORIES[first.objective.categoryId].name} to level ${first.objective.level} and ${task}.`;
};

const quest = <Id extends string>({ description, ...entry }: Omit<QuestEntry<Id>, "description"> & { description?: string }): QuestEntry<Id> => ({
    ...entry,
    description: description ?? autoDescription(entry.steps),
});

const TOOLMAKER_PROLOGUE = [
    quest({
        id: "first_swing",
        name: "First Swing",
        description: "Every adventure starts with raw materials. Mine some iron and chop some pine.",
        steps: [gather("iron", 4, "common"), gather("pine_log", 6, "common")],
        rewards: [gold(300)],
    }),
    quest({
        id: "fire_and_timber",
        name: "Fire and Timber",
        description: "Turn your raw materials into something useful. Matching rarities craft together.",
        steps: [craft("coal", 2, "common"), craft("iron_bar", 2, "common"), craft("pine_planks", 2, "common")],
        rewards: [gold(500)],
    }),
    quest({
        id: "first_pickaxe",
        name: "Your First Pickaxe",
        description: "Put your bars and planks together and equip a proper tool.",
        steps: [craft("iron_pickaxe", 1), equip("iron_pickaxe")],
        rewards: [gold(1_000), item("iron_lantern", "common")],
    }),
    quest({
        id: "tools_of_the_trade",
        name: "Tools of the Trade",
        description: "Light your way underground and forge an axe for the forest.",
        steps: [equip("iron_lantern"), craft("iron_axe", 1), equip("iron_axe"), level("mining", 5)],
        rewards: [gold(1_500), xp("logging", 500)],
    }),
];

const TOOLMAKER_APPRENTICE = [
    quest({
        id: "toolmaker_mining_5",
        name: "Apprentice Miner: Lv 5",
        steps: [level("mining", 5), gather("iron", 27)],
        rewards: [gold(500), item("iron_lantern", "common"), xp("smithing", 735)],
    }),
    quest({
        id: "toolmaker_smithing_5",
        name: "Apprentice Smith: Lv 5",
        steps: [level("smithing", 5), craft("iron_bar", 6)],
        rewards: [gold(500), item("iron_tongs", "common"), xp("logging", 735)],
    }),
    quest({
        id: "toolmaker_logging_5",
        name: "Apprentice Lumberjack: Lv 5",
        steps: [level("logging", 5), gather("pine_log", 27)],
        rewards: [gold(500), item("iron_log_hook", "common"), xp("woodworking", 735)],
    }),
    quest({
        id: "toolmaker_woodworking_5",
        name: "Apprentice Carpenter: Lv 5",
        steps: [level("woodworking", 5), craft("pine_planks", 6)],
        rewards: [gold(500), item("iron_chisel", "common"), xp("tooling", 735)],
    }),
    quest({
        id: "toolmaker_tooling_5",
        name: "Apprentice Toolmaker: Lv 5",
        steps: [level("tooling", 5), craft("iron_pickaxe", 3)],
        rewards: [gold(500), item("iron_file", "common"), xp("mining", 12_887)],
    }),
    quest({
        id: "toolmaker_set_1",
        name: "Iron Toolkit",
        description: "Forge and equip a full set of Iron tools.",
        steps: [
            equip("iron_pickaxe"),
            equip("iron_lantern"),
            equip("iron_axe"),
            equip("iron_log_hook"),
            equip("iron_hammer"),
            equip("iron_saw"),
        ],
        rewards: [gold(2_000)],
    }),
    quest({
        id: "toolmaker_mining_10",
        name: "Apprentice Miner: Lv 10",
        steps: [level("mining", 10), gather("iron", 480)],
        rewards: [gold(1_500), item("cobalt_pickaxe", "common"), xp("smithing", 12_887)],
    }),
    quest({
        id: "toolmaker_smithing_10",
        name: "Apprentice Smith: Lv 10",
        steps: [level("smithing", 10), craft("iron_bar", 110)],
        rewards: [gold(1_500), item("cobalt_hammer", "common"), xp("logging", 12_887)],
    }),
    quest({
        id: "toolmaker_logging_10",
        name: "Apprentice Lumberjack: Lv 10",
        steps: [level("logging", 10), gather("pine_log", 480)],
        rewards: [gold(1_500), item("cobalt_axe", "common"), xp("woodworking", 12_887)],
    }),
    quest({
        id: "toolmaker_woodworking_10",
        name: "Apprentice Carpenter: Lv 10",
        steps: [level("woodworking", 10), craft("pine_planks", 110)],
        rewards: [gold(1_500), item("cobalt_saw", "common"), xp("tooling", 12_887)],
    }),
    quest({
        id: "toolmaker_tooling_10",
        name: "Apprentice Toolmaker: Lv 10",
        steps: [level("tooling", 10), craft("iron_axe", 55)],
        rewards: [gold(1_500), item("cobalt_hammer", "common"), xp("mining", 24_751)],
    }),
];

const TOOLMAKER_JOURNEYMAN = [
    quest({
        id: "toolmaker_gate_2",
        name: "Deeper Veins",
        description: "Tier 2 is open. Put your new tools to work on Cobalt and Maple Log.",
        steps: [gather("cobalt", 200), gather("maple_log", 200), craft("cobalt_bar", 40), craft("maple_planks", 40)],
        rewards: [gold(25_000)],
    }),
    quest({
        id: "toolmaker_mining_13",
        name: "Journeyman Miner: Lv 13",
        steps: [level("mining", 13), gather("cobalt", 460)],
        rewards: [gold(3_000), xp("smithing", 24_751)],
    }),
    quest({
        id: "toolmaker_smithing_13",
        name: "Journeyman Smith: Lv 13",
        steps: [level("smithing", 13), craft("cobalt_bar", 110)],
        rewards: [gold(3_000), xp("logging", 24_751)],
    }),
    quest({
        id: "toolmaker_logging_13",
        name: "Journeyman Lumberjack: Lv 13",
        steps: [level("logging", 13), gather("maple_log", 460)],
        rewards: [gold(3_000), xp("woodworking", 24_751)],
    }),
    quest({
        id: "toolmaker_woodworking_13",
        name: "Journeyman Carpenter: Lv 13",
        steps: [level("woodworking", 13), craft("maple_planks", 110)],
        rewards: [gold(3_000), xp("tooling", 24_751)],
    }),
    quest({
        id: "toolmaker_tooling_13",
        name: "Journeyman Toolmaker: Lv 13",
        steps: [level("tooling", 13), craft("cobalt_hammer", 53)],
        rewards: [gold(3_000), xp("mining", 47_311)],
    }),
    quest({
        id: "toolmaker_mining_16",
        name: "Journeyman Miner: Lv 16",
        steps: [level("mining", 16), gather("cobalt", 880)],
        rewards: [gold(6_000), item("cobalt_lantern", "common"), xp("smithing", 47_311)],
    }),
    quest({
        id: "toolmaker_smithing_16",
        name: "Journeyman Smith: Lv 16",
        steps: [level("smithing", 16), craft("cobalt_bar", 200)],
        rewards: [gold(6_000), item("cobalt_tongs", "common"), xp("logging", 47_311)],
    }),
    quest({
        id: "toolmaker_logging_16",
        name: "Journeyman Lumberjack: Lv 16",
        steps: [level("logging", 16), gather("maple_log", 880)],
        rewards: [gold(6_000), item("cobalt_log_hook", "common"), xp("woodworking", 47_311)],
    }),
    quest({
        id: "toolmaker_woodworking_16",
        name: "Journeyman Carpenter: Lv 16",
        steps: [level("woodworking", 16), craft("maple_planks", 200)],
        rewards: [gold(6_000), item("cobalt_chisel", "common"), xp("tooling", 47_311)],
    }),
    quest({
        id: "toolmaker_tooling_16",
        name: "Journeyman Toolmaker: Lv 16",
        steps: [level("tooling", 16), craft("cobalt_saw", 130)],
        rewards: [gold(6_000), item("cobalt_file", "common"), xp("mining", 114_986)],
    }),
    quest({
        id: "toolmaker_fortune_2",
        name: "Lucky Strike",
        description: "Luck favours the patient. Find rare Cobalt and Maple Log.",
        steps: [gather("cobalt", 5, "rare"), gather("maple_log", 5, "rare")],
        rewards: [gold(25_000)],
    }),
    quest({
        id: "toolmaker_mining_20",
        name: "Journeyman Miner: Lv 20",
        steps: [level("mining", 20), gather("cobalt", 2_100)],
        rewards: [gold(14_000), xp("smithing", 114_986)],
    }),
    quest({
        id: "toolmaker_smithing_20",
        name: "Journeyman Smith: Lv 20",
        steps: [level("smithing", 20), craft("cobalt_bar", 490)],
        rewards: [gold(14_000), xp("logging", 114_986)],
    }),
    quest({
        id: "toolmaker_logging_20",
        name: "Journeyman Lumberjack: Lv 20",
        steps: [level("logging", 20), gather("maple_log", 2_100)],
        rewards: [gold(14_000), xp("woodworking", 114_986)],
    }),
    quest({
        id: "toolmaker_woodworking_20",
        name: "Journeyman Carpenter: Lv 20",
        steps: [level("woodworking", 20), craft("maple_planks", 490)],
        rewards: [gold(14_000), xp("tooling", 114_986)],
    }),
    quest({
        id: "toolmaker_tooling_20",
        name: "Journeyman Toolmaker: Lv 20",
        steps: [level("tooling", 20), craft("cobalt_lantern", 490)],
        rewards: [gold(14_000), xp("mining", 264_627)],
    }),
    quest({
        id: "toolmaker_set_2",
        name: "Cobalt Toolkit",
        description: "Forge and equip a full set of Cobalt tools.",
        steps: [
            equip("cobalt_pickaxe"),
            equip("cobalt_lantern"),
            equip("cobalt_axe"),
            equip("cobalt_log_hook"),
            equip("cobalt_hammer"),
            equip("cobalt_saw"),
        ],
        rewards: [gold(25_000)],
    }),
    quest({
        id: "toolmaker_mining_25",
        name: "Journeyman Miner: Lv 25",
        steps: [level("mining", 25), gather("cobalt", 4_900)],
        rewards: [gold(33_000), item("obsidian_pickaxe", "common"), xp("smithing", 264_627)],
    }),
    quest({
        id: "toolmaker_smithing_25",
        name: "Journeyman Smith: Lv 25",
        steps: [level("smithing", 25), craft("cobalt_bar", 1_100)],
        rewards: [gold(33_000), item("obsidian_hammer", "common"), xp("logging", 264_627)],
    }),
    quest({
        id: "toolmaker_logging_25",
        name: "Journeyman Lumberjack: Lv 25",
        steps: [level("logging", 25), gather("maple_log", 4_900)],
        rewards: [gold(33_000), item("obsidian_axe", "common"), xp("woodworking", 264_627)],
    }),
    quest({
        id: "toolmaker_woodworking_25",
        name: "Journeyman Carpenter: Lv 25",
        steps: [level("woodworking", 25), craft("maple_planks", 1_100)],
        rewards: [gold(33_000), item("obsidian_saw", "common"), xp("tooling", 264_627)],
    }),
    quest({
        id: "toolmaker_tooling_25",
        name: "Journeyman Toolmaker: Lv 25",
        steps: [level("tooling", 25), craft("cobalt_log_hook", 750)],
        rewards: [gold(33_000), item("obsidian_hammer", "common"), xp("mining", 245_719)],
    }),
];

const TOOLMAKER_ARTISAN = [
    quest({
        id: "toolmaker_gate_3",
        name: "Into the Dark",
        description: "Tier 3 is open. Put your new tools to work on Obsidian and Oak Log.",
        steps: [gather("obsidian", 300), gather("oak_log", 300), craft("obsidian_bar", 60), craft("oak_planks", 60)],
        rewards: [gold(175_000)],
    }),
    quest({
        id: "toolmaker_mining_28",
        name: "Artisan Miner: Lv 28",
        steps: [level("mining", 28), gather("obsidian", 3_000)],
        rewards: [gold(35_000), xp("smithing", 245_719)],
    }),
    quest({
        id: "toolmaker_smithing_28",
        name: "Artisan Smith: Lv 28",
        steps: [level("smithing", 28), craft("obsidian_bar", 700)],
        rewards: [gold(35_000), xp("logging", 245_719)],
    }),
    quest({
        id: "toolmaker_logging_28",
        name: "Artisan Lumberjack: Lv 28",
        steps: [level("logging", 28), gather("oak_log", 3_000)],
        rewards: [gold(35_000), xp("woodworking", 245_719)],
    }),
    quest({
        id: "toolmaker_woodworking_28",
        name: "Artisan Carpenter: Lv 28",
        steps: [level("woodworking", 28), craft("oak_planks", 700)],
        rewards: [gold(35_000), xp("tooling", 245_719)],
    }),
    quest({
        id: "toolmaker_tooling_28",
        name: "Artisan Toolmaker: Lv 28",
        steps: [level("tooling", 28), craft("obsidian_pickaxe", 350)],
        rewards: [gold(35_000), xp("mining", 458_139)],
    }),
    quest({
        id: "toolmaker_mining_32",
        name: "Artisan Miner: Lv 32",
        steps: [level("mining", 32), gather("obsidian", 5_700)],
        rewards: [gold(65_000), xp("smithing", 458_139)],
    }),
    quest({
        id: "toolmaker_smithing_32",
        name: "Artisan Smith: Lv 32",
        steps: [level("smithing", 32), craft("obsidian_bar", 1_300)],
        rewards: [gold(65_000), xp("logging", 458_139)],
    }),
    quest({
        id: "toolmaker_logging_32",
        name: "Artisan Lumberjack: Lv 32",
        steps: [level("logging", 32), gather("oak_log", 5_700)],
        rewards: [gold(65_000), xp("woodworking", 458_139)],
    }),
    quest({
        id: "toolmaker_woodworking_32",
        name: "Artisan Carpenter: Lv 32",
        steps: [level("woodworking", 32), craft("oak_planks", 1_300)],
        rewards: [gold(65_000), xp("tooling", 458_139)],
    }),
    quest({
        id: "toolmaker_tooling_32",
        name: "Artisan Toolmaker: Lv 32",
        steps: [level("tooling", 32), craft("obsidian_axe", 650)],
        rewards: [gold(65_000), xp("mining", 640_580)],
    }),
    quest({
        id: "toolmaker_mining_36",
        name: "Artisan Miner: Lv 36",
        steps: [level("mining", 36), gather("obsidian", 7_900)],
        rewards: [gold(90_000), item("obsidian_lantern", "rare"), xp("smithing", 640_580)],
    }),
    quest({
        id: "toolmaker_smithing_36",
        name: "Artisan Smith: Lv 36",
        steps: [level("smithing", 36), craft("obsidian_bar", 1_800)],
        rewards: [gold(90_000), item("obsidian_tongs", "rare"), xp("logging", 640_580)],
    }),
    quest({
        id: "toolmaker_logging_36",
        name: "Artisan Lumberjack: Lv 36",
        steps: [level("logging", 36), gather("oak_log", 7_900)],
        rewards: [gold(90_000), item("obsidian_log_hook", "rare"), xp("woodworking", 640_580)],
    }),
    quest({
        id: "toolmaker_woodworking_36",
        name: "Artisan Carpenter: Lv 36",
        steps: [level("woodworking", 36), craft("oak_planks", 1_800)],
        rewards: [gold(90_000), item("obsidian_chisel", "rare"), xp("tooling", 640_580)],
    }),
    quest({
        id: "toolmaker_tooling_36",
        name: "Artisan Toolmaker: Lv 36",
        steps: [level("tooling", 36), craft("obsidian_hammer", 910)],
        rewards: [gold(90_000), item("obsidian_file", "rare"), xp("mining", 862_057)],
    }),
    quest({
        id: "toolmaker_fortune_3",
        name: "Glittering Depths",
        description: "Luck favours the patient. Find epic Obsidian and Oak Log.",
        steps: [gather("obsidian", 1, "epic"), gather("oak_log", 1, "epic")],
        rewards: [gold(175_000)],
    }),
    quest({
        id: "toolmaker_mining_40",
        name: "Artisan Miner: Lv 40",
        steps: [level("mining", 40), gather("obsidian", 11_000)],
        rewards: [gold(120_000), xp("smithing", 862_057)],
    }),
    quest({
        id: "toolmaker_smithing_40",
        name: "Artisan Smith: Lv 40",
        steps: [level("smithing", 40), craft("obsidian_bar", 2_500)],
        rewards: [gold(120_000), xp("logging", 862_057)],
    }),
    quest({
        id: "toolmaker_logging_40",
        name: "Artisan Lumberjack: Lv 40",
        steps: [level("logging", 40), gather("oak_log", 11_000)],
        rewards: [gold(120_000), xp("woodworking", 862_057)],
    }),
    quest({
        id: "toolmaker_woodworking_40",
        name: "Artisan Carpenter: Lv 40",
        steps: [level("woodworking", 40), craft("oak_planks", 2_500)],
        rewards: [gold(120_000), xp("tooling", 862_057)],
    }),
    quest({
        id: "toolmaker_tooling_40",
        name: "Artisan Toolmaker: Lv 40",
        steps: [level("tooling", 40), craft("obsidian_saw", 1_600)],
        rewards: [gold(120_000), xp("mining", 816_939)],
    }),
    quest({
        id: "toolmaker_mining_43",
        name: "Artisan Miner: Lv 43",
        steps: [level("mining", 43), gather("obsidian", 10_000)],
        rewards: [gold(115_000), xp("smithing", 816_939)],
    }),
    quest({
        id: "toolmaker_smithing_43",
        name: "Artisan Smith: Lv 43",
        steps: [level("smithing", 43), craft("obsidian_bar", 2_300)],
        rewards: [gold(115_000), xp("logging", 816_939)],
    }),
    quest({
        id: "toolmaker_logging_43",
        name: "Artisan Lumberjack: Lv 43",
        steps: [level("logging", 43), gather("oak_log", 10_000)],
        rewards: [gold(115_000), xp("woodworking", 816_939)],
    }),
    quest({
        id: "toolmaker_woodworking_43",
        name: "Artisan Carpenter: Lv 43",
        steps: [level("woodworking", 43), craft("oak_planks", 2_300)],
        rewards: [gold(115_000), xp("tooling", 816_939)],
    }),
    quest({
        id: "toolmaker_tooling_43",
        name: "Artisan Toolmaker: Lv 43",
        steps: [level("tooling", 43), craft("obsidian_lantern", 2_300)],
        rewards: [gold(115_000), xp("mining", 636_039)],
    }),
    quest({
        id: "toolmaker_set_3",
        name: "Obsidian Toolkit",
        description: "Forge and equip a full set of Obsidian tools.",
        steps: [
            equip("obsidian_pickaxe"),
            equip("obsidian_lantern"),
            equip("obsidian_axe"),
            equip("obsidian_log_hook"),
            equip("obsidian_hammer"),
            equip("obsidian_saw"),
        ],
        rewards: [gold(175_000)],
    }),
    quest({
        id: "toolmaker_mining_45",
        name: "Artisan Miner: Lv 45",
        steps: [level("mining", 45), gather("obsidian", 7_900)],
        rewards: [gold(95_000), item("rhodonite_pickaxe", "common"), xp("smithing", 636_039)],
    }),
    quest({
        id: "toolmaker_smithing_45",
        name: "Artisan Smith: Lv 45",
        steps: [level("smithing", 45), craft("obsidian_bar", 1_800)],
        rewards: [gold(95_000), item("rhodonite_hammer", "common"), xp("logging", 636_039)],
    }),
    quest({
        id: "toolmaker_logging_45",
        name: "Artisan Lumberjack: Lv 45",
        steps: [level("logging", 45), gather("oak_log", 7_900)],
        rewards: [gold(95_000), item("rhodonite_axe", "common"), xp("woodworking", 636_039)],
    }),
    quest({
        id: "toolmaker_woodworking_45",
        name: "Artisan Carpenter: Lv 45",
        steps: [level("woodworking", 45), craft("oak_planks", 1_800)],
        rewards: [gold(95_000), item("rhodonite_saw", "common"), xp("tooling", 636_039)],
    }),
    quest({
        id: "toolmaker_tooling_45",
        name: "Artisan Toolmaker: Lv 45",
        steps: [level("tooling", 45), craft("obsidian_log_hook", 1_200)],
        rewards: [gold(95_000), item("rhodonite_hammer", "common"), xp("mining", 1_105_479)],
    }),
];

const TOOLMAKER_MASTER = [
    quest({
        id: "toolmaker_gate_4",
        name: "Heart of the Mountain",
        description: "Tier 4 is open. Put your new tools to work on Rhodonite and Redwood Log.",
        steps: [
            gather("rhodonite", 400),
            gather("redwood_log", 400),
            craft("rhodonite_bar", 80),
            craft("redwood_planks", 80),
        ],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "toolmaker_mining_48",
        name: "Master Miner: Lv 48",
        steps: [level("mining", 48), gather("rhodonite", 10_000)],
        rewards: [gold(190_000), xp("smithing", 1_105_479)],
    }),
    quest({
        id: "toolmaker_smithing_48",
        name: "Master Smith: Lv 48",
        steps: [level("smithing", 48), craft("rhodonite_bar", 2_400)],
        rewards: [gold(190_000), xp("logging", 1_105_479)],
    }),
    quest({
        id: "toolmaker_logging_48",
        name: "Master Lumberjack: Lv 48",
        steps: [level("logging", 48), gather("redwood_log", 10_000)],
        rewards: [gold(190_000), xp("woodworking", 1_105_479)],
    }),
    quest({
        id: "toolmaker_woodworking_48",
        name: "Master Carpenter: Lv 48",
        steps: [level("woodworking", 48), craft("redwood_planks", 2_400)],
        rewards: [gold(190_000), xp("tooling", 1_105_479)],
    }),
    quest({
        id: "toolmaker_tooling_48",
        name: "Master Toolmaker: Lv 48",
        steps: [level("tooling", 48), craft("rhodonite_pickaxe", 1_200)],
        rewards: [gold(190_000), xp("mining", 1_787_902)],
    }),
    quest({
        id: "toolmaker_mining_52",
        name: "Master Miner: Lv 52",
        steps: [level("mining", 52), gather("rhodonite", 17_000)],
        rewards: [gold(300_000), xp("smithing", 1_787_902)],
    }),
    quest({
        id: "toolmaker_smithing_52",
        name: "Master Smith: Lv 52",
        steps: [level("smithing", 52), craft("rhodonite_bar", 3_800)],
        rewards: [gold(300_000), xp("logging", 1_787_902)],
    }),
    quest({
        id: "toolmaker_logging_52",
        name: "Master Lumberjack: Lv 52",
        steps: [level("logging", 52), gather("redwood_log", 17_000)],
        rewards: [gold(300_000), xp("woodworking", 1_787_902)],
    }),
    quest({
        id: "toolmaker_woodworking_52",
        name: "Master Carpenter: Lv 52",
        steps: [level("woodworking", 52), craft("redwood_planks", 3_800)],
        rewards: [gold(300_000), xp("tooling", 1_787_902)],
    }),
    quest({
        id: "toolmaker_tooling_52",
        name: "Master Toolmaker: Lv 52",
        steps: [level("tooling", 52), craft("rhodonite_axe", 1_900)],
        rewards: [gold(300_000), xp("mining", 2_192_191)],
    }),
    quest({
        id: "toolmaker_mining_56",
        name: "Master Miner: Lv 56",
        steps: [level("mining", 56), gather("rhodonite", 20_000)],
        rewards: [gold(370_000), xp("smithing", 2_192_191)],
    }),
    quest({
        id: "toolmaker_smithing_56",
        name: "Master Smith: Lv 56",
        steps: [level("smithing", 56), craft("rhodonite_bar", 4_700)],
        rewards: [gold(370_000), xp("logging", 2_192_191)],
    }),
    quest({
        id: "toolmaker_logging_56",
        name: "Master Lumberjack: Lv 56",
        steps: [level("logging", 56), gather("redwood_log", 20_000)],
        rewards: [gold(370_000), xp("woodworking", 2_192_191)],
    }),
    quest({
        id: "toolmaker_woodworking_56",
        name: "Master Carpenter: Lv 56",
        steps: [level("woodworking", 56), craft("redwood_planks", 4_700)],
        rewards: [gold(370_000), xp("tooling", 2_192_191)],
    }),
    quest({
        id: "toolmaker_tooling_56",
        name: "Master Toolmaker: Lv 56",
        steps: [level("tooling", 56), craft("rhodonite_hammer", 2_300)],
        rewards: [gold(370_000), xp("mining", 2_648_364)],
    }),
    quest({
        id: "toolmaker_fortune_4",
        name: "Fortune's Seam",
        description: "Luck favours the patient. Find epic Rhodonite and Redwood Log.",
        steps: [gather("rhodonite", 1, "epic"), gather("redwood_log", 1, "epic")],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "toolmaker_mining_60",
        name: "Master Miner: Lv 60",
        steps: [level("mining", 60), gather("rhodonite", 25_000)],
        rewards: [gold(450_000), item("rhodonite_lantern", "rare"), xp("smithing", 2_648_364)],
    }),
    quest({
        id: "toolmaker_smithing_60",
        name: "Master Smith: Lv 60",
        steps: [level("smithing", 60), craft("rhodonite_bar", 5_700)],
        rewards: [gold(450_000), item("rhodonite_tongs", "rare"), xp("logging", 2_648_364)],
    }),
    quest({
        id: "toolmaker_logging_60",
        name: "Master Lumberjack: Lv 60",
        steps: [level("logging", 60), gather("redwood_log", 25_000)],
        rewards: [gold(450_000), item("rhodonite_log_hook", "rare"), xp("woodworking", 2_648_364)],
    }),
    quest({
        id: "toolmaker_woodworking_60",
        name: "Master Carpenter: Lv 60",
        steps: [level("woodworking", 60), craft("redwood_planks", 5_700)],
        rewards: [gold(450_000), item("rhodonite_chisel", "rare"), xp("tooling", 2_648_364)],
    }),
    quest({
        id: "toolmaker_tooling_60",
        name: "Master Toolmaker: Lv 60",
        steps: [level("tooling", 60), craft("rhodonite_saw", 3_800)],
        rewards: [gold(450_000), item("rhodonite_file", "rare"), xp("mining", 3_158_738)],
    }),
    quest({
        id: "toolmaker_mining_64",
        name: "Master Miner: Lv 64",
        steps: [level("mining", 64), gather("rhodonite", 29_000)],
        rewards: [gold(535_000), xp("smithing", 3_158_738)],
    }),
    quest({
        id: "toolmaker_smithing_64",
        name: "Master Smith: Lv 64",
        steps: [level("smithing", 64), craft("rhodonite_bar", 6_700)],
        rewards: [gold(535_000), xp("logging", 3_158_738)],
    }),
    quest({
        id: "toolmaker_logging_64",
        name: "Master Lumberjack: Lv 64",
        steps: [level("logging", 64), gather("redwood_log", 29_000)],
        rewards: [gold(535_000), xp("woodworking", 3_158_738)],
    }),
    quest({
        id: "toolmaker_woodworking_64",
        name: "Master Carpenter: Lv 64",
        steps: [level("woodworking", 64), craft("redwood_planks", 6_700)],
        rewards: [gold(535_000), xp("tooling", 3_158_738)],
    }),
    quest({
        id: "toolmaker_tooling_64",
        name: "Master Toolmaker: Lv 64",
        steps: [level("tooling", 64), craft("rhodonite_lantern", 6_700)],
        rewards: [gold(535_000), xp("mining", 2_737_864)],
    }),
    quest({
        id: "toolmaker_mining_67",
        name: "Master Miner: Lv 67",
        steps: [level("mining", 67), gather("rhodonite", 25_000)],
        rewards: [gold(465_000), xp("smithing", 2_737_864)],
    }),
    quest({
        id: "toolmaker_smithing_67",
        name: "Master Smith: Lv 67",
        steps: [level("smithing", 67), craft("rhodonite_bar", 5_900)],
        rewards: [gold(465_000), xp("logging", 2_737_864)],
    }),
    quest({
        id: "toolmaker_logging_67",
        name: "Master Lumberjack: Lv 67",
        steps: [level("logging", 67), gather("redwood_log", 25_000)],
        rewards: [gold(465_000), xp("woodworking", 2_737_864)],
    }),
    quest({
        id: "toolmaker_woodworking_67",
        name: "Master Carpenter: Lv 67",
        steps: [level("woodworking", 67), craft("redwood_planks", 5_900)],
        rewards: [gold(465_000), xp("tooling", 2_737_864)],
    }),
    quest({
        id: "toolmaker_tooling_67",
        name: "Master Toolmaker: Lv 67",
        steps: [level("tooling", 67), craft("rhodonite_log_hook", 3_900)],
        rewards: [gold(465_000), xp("mining", 3_081_288)],
    }),
    quest({
        id: "toolmaker_set_4",
        name: "Rhodonite Toolkit",
        description: "Forge and equip a full set of Rhodonite tools.",
        steps: [
            equip("rhodonite_pickaxe"),
            equip("rhodonite_lantern"),
            equip("rhodonite_axe"),
            equip("rhodonite_log_hook"),
            equip("rhodonite_hammer"),
            equip("rhodonite_saw"),
        ],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "toolmaker_mining_70",
        name: "Master Miner: Lv 70",
        steps: [level("mining", 70), gather("rhodonite", 29_000)],
        rewards: [gold(525_000), item("magmite_pickaxe", "uncommon"), xp("smithing", 3_081_288)],
    }),
    quest({
        id: "toolmaker_smithing_70",
        name: "Master Smith: Lv 70",
        steps: [level("smithing", 70), craft("rhodonite_bar", 6_600)],
        rewards: [gold(525_000), item("magmite_hammer", "uncommon"), xp("logging", 3_081_288)],
    }),
    quest({
        id: "toolmaker_logging_70",
        name: "Master Lumberjack: Lv 70",
        steps: [level("logging", 70), gather("redwood_log", 29_000)],
        rewards: [gold(525_000), item("magmite_axe", "uncommon"), xp("woodworking", 3_081_288)],
    }),
    quest({
        id: "toolmaker_woodworking_70",
        name: "Master Carpenter: Lv 70",
        steps: [level("woodworking", 70), craft("redwood_planks", 6_600)],
        rewards: [gold(525_000), item("magmite_saw", "uncommon"), xp("tooling", 3_081_288)],
    }),
    quest({
        id: "toolmaker_tooling_70",
        name: "Master Toolmaker: Lv 70",
        steps: [level("tooling", 70), craft("rhodonite_pickaxe", 3_300)],
        rewards: [gold(525_000), item("magmite_hammer", "uncommon"), xp("mining", 4_686_440)],
    }),
];

const TOOLMAKER_GRANDMASTER = [
    quest({
        id: "toolmaker_gate_5",
        name: "The Last Vein",
        description: "Tier 5 is open. Put your new tools to work on Magmite and Ash Log.",
        steps: [gather("magmite", 500), gather("ash_log", 500), craft("magmite_bar", 100), craft("ash_planks", 100)],
        rewards: [gold(3_200_000)],
    }),
    quest({
        id: "toolmaker_mining_74",
        name: "Grandmaster Miner: Lv 74",
        steps: [level("mining", 74), gather("magmite", 35_000)],
        rewards: [gold(950_000), xp("smithing", 4_686_440)],
    }),
    quest({
        id: "toolmaker_smithing_74",
        name: "Grandmaster Smith: Lv 74",
        steps: [level("smithing", 74), craft("magmite_bar", 8_000)],
        rewards: [gold(950_000), xp("logging", 4_686_440)],
    }),
    quest({
        id: "toolmaker_logging_74",
        name: "Grandmaster Lumberjack: Lv 74",
        steps: [level("logging", 74), gather("ash_log", 35_000)],
        rewards: [gold(950_000), xp("woodworking", 4_686_440)],
    }),
    quest({
        id: "toolmaker_woodworking_74",
        name: "Grandmaster Carpenter: Lv 74",
        steps: [level("woodworking", 74), craft("ash_planks", 8_000)],
        rewards: [gold(950_000), xp("tooling", 4_686_440)],
    }),
    quest({
        id: "toolmaker_tooling_74",
        name: "Grandmaster Toolmaker: Lv 74",
        steps: [level("tooling", 74), craft("magmite_axe", 4_000)],
        rewards: [gold(950_000), xp("mining", 5_403_882)],
    }),
    quest({
        id: "toolmaker_mining_78",
        name: "Grandmaster Miner: Lv 78",
        steps: [level("mining", 78), gather("magmite", 40_000)],
        rewards: [gold(1_100_000), xp("smithing", 5_403_882)],
    }),
    quest({
        id: "toolmaker_smithing_78",
        name: "Grandmaster Smith: Lv 78",
        steps: [level("smithing", 78), craft("magmite_bar", 9_200)],
        rewards: [gold(1_100_000), xp("logging", 5_403_882)],
    }),
    quest({
        id: "toolmaker_logging_78",
        name: "Grandmaster Lumberjack: Lv 78",
        steps: [level("logging", 78), gather("ash_log", 40_000)],
        rewards: [gold(1_100_000), xp("woodworking", 5_403_882)],
    }),
    quest({
        id: "toolmaker_woodworking_78",
        name: "Grandmaster Carpenter: Lv 78",
        steps: [level("woodworking", 78), craft("ash_planks", 9_200)],
        rewards: [gold(1_100_000), xp("tooling", 5_403_882)],
    }),
    quest({
        id: "toolmaker_tooling_78",
        name: "Grandmaster Toolmaker: Lv 78",
        steps: [level("tooling", 78), craft("magmite_hammer", 4_600)],
        rewards: [gold(1_100_000), xp("mining", 6_185_230)],
    }),
    quest({
        id: "toolmaker_mining_82",
        name: "Grandmaster Miner: Lv 82",
        steps: [level("mining", 82), gather("magmite", 46_000)],
        rewards: [gold(1_250_000), xp("smithing", 6_185_230)],
    }),
    quest({
        id: "toolmaker_smithing_82",
        name: "Grandmaster Smith: Lv 82",
        steps: [level("smithing", 82), craft("magmite_bar", 11_000)],
        rewards: [gold(1_250_000), xp("logging", 6_185_230)],
    }),
    quest({
        id: "toolmaker_logging_82",
        name: "Grandmaster Lumberjack: Lv 82",
        steps: [level("logging", 82), gather("ash_log", 46_000)],
        rewards: [gold(1_250_000), xp("woodworking", 6_185_230)],
    }),
    quest({
        id: "toolmaker_woodworking_82",
        name: "Grandmaster Carpenter: Lv 82",
        steps: [level("woodworking", 82), craft("ash_planks", 11_000)],
        rewards: [gold(1_250_000), xp("tooling", 6_185_230)],
    }),
    quest({
        id: "toolmaker_tooling_82",
        name: "Grandmaster Toolmaker: Lv 82",
        steps: [level("tooling", 82), craft("magmite_saw", 7_000)],
        rewards: [gold(1_250_000), xp("mining", 7_032_510)],
    }),
    quest({
        id: "toolmaker_fortune_5",
        name: "Mother Lode",
        description: "Luck favours the patient. Find epic Magmite and Ash Log.",
        steps: [gather("magmite", 1, "epic"), gather("ash_log", 1, "epic")],
        rewards: [gold(3_200_000)],
    }),
    quest({
        id: "toolmaker_mining_86",
        name: "Grandmaster Miner: Lv 86",
        steps: [level("mining", 86), gather("magmite", 52_000)],
        rewards: [gold(1_450_000), item("magmite_lantern", "rare"), xp("smithing", 7_032_510)],
    }),
    quest({
        id: "toolmaker_smithing_86",
        name: "Grandmaster Smith: Lv 86",
        steps: [level("smithing", 86), craft("magmite_bar", 12_000)],
        rewards: [gold(1_450_000), item("magmite_tongs", "rare"), xp("logging", 7_032_510)],
    }),
    quest({
        id: "toolmaker_logging_86",
        name: "Grandmaster Lumberjack: Lv 86",
        steps: [level("logging", 86), gather("ash_log", 52_000)],
        rewards: [gold(1_450_000), item("magmite_log_hook", "rare"), xp("woodworking", 7_032_510)],
    }),
    quest({
        id: "toolmaker_woodworking_86",
        name: "Grandmaster Carpenter: Lv 86",
        steps: [level("woodworking", 86), craft("ash_planks", 12_000)],
        rewards: [gold(1_450_000), item("magmite_chisel", "rare"), xp("tooling", 7_032_510)],
    }),
    quest({
        id: "toolmaker_tooling_86",
        name: "Grandmaster Toolmaker: Lv 86",
        steps: [level("tooling", 86), craft("magmite_lantern", 12_000)],
        rewards: [gold(1_450_000), item("magmite_file", "rare"), xp("mining", 7_947_703)],
    }),
    quest({
        id: "toolmaker_mining_90",
        name: "Grandmaster Miner: Lv 90",
        steps: [level("mining", 90), gather("magmite", 59_000)],
        rewards: [gold(1_600_000), xp("smithing", 7_947_703)],
    }),
    quest({
        id: "toolmaker_smithing_90",
        name: "Grandmaster Smith: Lv 90",
        steps: [level("smithing", 90), craft("magmite_bar", 14_000)],
        rewards: [gold(1_600_000), xp("logging", 7_947_703)],
    }),
    quest({
        id: "toolmaker_logging_90",
        name: "Grandmaster Lumberjack: Lv 90",
        steps: [level("logging", 90), gather("ash_log", 59_000)],
        rewards: [gold(1_600_000), xp("woodworking", 7_947_703)],
    }),
    quest({
        id: "toolmaker_woodworking_90",
        name: "Grandmaster Carpenter: Lv 90",
        steps: [level("woodworking", 90), craft("ash_planks", 14_000)],
        rewards: [gold(1_600_000), xp("tooling", 7_947_703)],
    }),
    quest({
        id: "toolmaker_tooling_90",
        name: "Grandmaster Toolmaker: Lv 90",
        steps: [level("tooling", 90), craft("magmite_log_hook", 9_100)],
        rewards: [gold(1_600_000), xp("mining", 8_932_758)],
    }),
    quest({
        id: "toolmaker_mining_94",
        name: "Grandmaster Miner: Lv 94",
        steps: [level("mining", 94), gather("magmite", 66_000)],
        rewards: [gold(1_800_000), xp("smithing", 8_932_758)],
    }),
    quest({
        id: "toolmaker_smithing_94",
        name: "Grandmaster Smith: Lv 94",
        steps: [level("smithing", 94), craft("magmite_bar", 15_000)],
        rewards: [gold(1_800_000), xp("logging", 8_932_758)],
    }),
    quest({
        id: "toolmaker_logging_94",
        name: "Grandmaster Lumberjack: Lv 94",
        steps: [level("logging", 94), gather("ash_log", 66_000)],
        rewards: [gold(1_800_000), xp("woodworking", 8_932_758)],
    }),
    quest({
        id: "toolmaker_woodworking_94",
        name: "Grandmaster Carpenter: Lv 94",
        steps: [level("woodworking", 94), craft("ash_planks", 15_000)],
        rewards: [gold(1_800_000), xp("tooling", 8_932_758)],
    }),
    quest({
        id: "toolmaker_tooling_94",
        name: "Grandmaster Toolmaker: Lv 94",
        steps: [level("tooling", 94), craft("magmite_pickaxe", 7_600)],
        rewards: [gold(1_800_000), xp("mining", 12_660_696)],
    }),
    quest({
        id: "toolmaker_set_5",
        name: "Magmite Toolkit",
        description: "Forge and equip a full set of Magmite tools.",
        steps: [
            equip("magmite_pickaxe"),
            equip("magmite_lantern"),
            equip("magmite_axe"),
            equip("magmite_log_hook"),
            equip("magmite_hammer"),
            equip("magmite_saw"),
        ],
        rewards: [gold(3_200_000)],
    }),
    quest({
        id: "toolmaker_mining_99",
        name: "Grandmaster Miner: Lv 99",
        steps: [level("mining", 99), gather("magmite", 94_000)],
        rewards: [gold(2_600_000), item("magmite_pickaxe", "epic"), xp("smithing", 12_660_696)],
    }),
    quest({
        id: "toolmaker_smithing_99",
        name: "Grandmaster Smith: Lv 99",
        steps: [level("smithing", 99), craft("magmite_bar", 22_000)],
        rewards: [gold(2_600_000), item("magmite_hammer", "epic"), xp("logging", 12_660_696)],
    }),
    quest({
        id: "toolmaker_logging_99",
        name: "Grandmaster Lumberjack: Lv 99",
        steps: [level("logging", 99), gather("ash_log", 94_000)],
        rewards: [gold(2_600_000), item("magmite_axe", "epic"), xp("woodworking", 12_660_696)],
    }),
    quest({
        id: "toolmaker_woodworking_99",
        name: "Grandmaster Carpenter: Lv 99",
        steps: [level("woodworking", 99), craft("ash_planks", 22_000)],
        rewards: [gold(2_600_000), item("magmite_saw", "epic"), xp("tooling", 12_660_696)],
    }),
    quest({
        id: "toolmaker_tooling_99",
        name: "Grandmaster Toolmaker: Lv 99",
        steps: [level("tooling", 99), craft("magmite_axe", 11_000)],
        rewards: [gold(2_600_000), item("magmite_hammer", "epic")],
    }),
];

const TOOLMAKER_FINALE = [
    quest({
        id: "epic_toolset",
        name: "Epic Toolset",
        description: "The finest tools a master can make. Equip Epic Magmite tools for mining and logging.",
        steps: [
            equip("magmite_pickaxe", "epic"),
            equip("magmite_lantern", "epic"),
            equip("magmite_axe", "epic"),
            equip("magmite_log_hook", "epic"),
        ],
        rewards: [gold(5_000_000)],
    }),
    quest({
        id: "forged_in_legend",
        name: "Forged in Legend",
        description: "A tool worthy of legend. Craft a Legendary Magmite Pickaxe.",
        steps: [craft("magmite_pickaxe", 1, "legendary")],
        rewards: [gold(5_000_000), item("magmite_bar", "legendary", 2), item("ash_planks", "legendary", 2)],
    }),
    quest({
        id: "legendary_toolset",
        name: "Legendary Toolset",
        description: "Only legends work with tools like these. Equip Legendary Magmite tools for mining and logging.",
        steps: [
            equip("magmite_pickaxe", "legendary"),
            equip("magmite_lantern", "legendary"),
            equip("magmite_axe", "legendary"),
            equip("magmite_log_hook", "legendary"),
        ],
        rewards: [gold(10_000_000), item("magmite_bar", "mythical", 2)],
    }),
];

const OUTFITTER_PROLOGUE = [
    quest({
        id: "forager_and_hunter",
        name: "Forager and Hunter",
        description: "There's more out there than ore and wood. Try your hand at foraging and hunting.",
        steps: [
            gather("jute", 10, "common"),
            gather("rabbit_hide", 10, "common"),
            craft("iron_sickle", 1),
            craft("iron_spear", 1),
        ],
        rewards: [gold(2_000), item("iron_shears", "common"), item("iron_skinning_knife", "common")],
    }),
    quest({
        id: "needle_and_hide",
        name: "Needle and Hide",
        description: "Weave cloth and tan leather into gear that helps you work.",
        steps: [
            craft("jute_cloth", 4, "common"),
            craft("rough_leather", 4, "common"),
            craft("jute_gloves", 1),
            craft("rough_leather_hood", 1),
            equip("rough_leather_hood"),
        ],
        rewards: [gold(3_000), item("jute_hat", "uncommon")],
    }),
    quest({
        id: "rough_outfit",
        name: "Rough Outfit",
        description: "Dress for the job. A full outfit makes every task easier.",
        steps: [
            craft("rough_leather_tunic", 1),
            craft("rough_leather_pants", 1),
            craft("jute_shirt", 1),
            craft("jute_pants", 1),
            equip("rough_leather_tunic"),
        ],
        rewards: [gold(2_000), item("quartz", "common", 2), item("iron_bar", "common", 2)],
    }),
    quest({
        id: "first_ring",
        name: "First Ring",
        description: "Cut your quartz, then set it in a band of iron. Rings carry special effects instead of stats.",
        steps: [craft("quartz_ring", 1), equip("quartz_ring")],
        rewards: [gold(2_000), item("quartz", "common", 10)],
    }),
];

const OUTFITTER_APPRENTICE = [
    quest({
        id: "outfitter_foraging_5",
        name: "Apprentice Forager: Lv 5",
        steps: [level("foraging", 5), gather("jute", 27)],
        rewards: [gold(500), item("iron_shears", "common"), xp("tailoring", 735)],
    }),
    quest({
        id: "outfitter_tailoring_5",
        name: "Apprentice Tailor: Lv 5",
        steps: [level("tailoring", 5), craft("jute_cloth", 6)],
        rewards: [gold(500), item("iron_thimble", "common"), xp("hunting", 735)],
    }),
    quest({
        id: "outfitter_hunting_5",
        name: "Apprentice Hunter: Lv 5",
        steps: [level("hunting", 5), gather("rabbit_hide", 27)],
        rewards: [gold(500), item("iron_skinning_knife", "common"), xp("leatherworking", 735)],
    }),
    quest({
        id: "outfitter_leatherworking_5",
        name: "Apprentice Tanner: Lv 5",
        steps: [level("leatherworking", 5), craft("rough_leather", 6)],
        rewards: [gold(500), item("iron_awl", "common"), xp("foraging", 12_887)],
    }),
    quest({
        id: "outfitter_set_1",
        name: "Jute and Rough Leather Outfit",
        description: "Stitch and equip a full tier 1 outfit.",
        steps: [
            equip("jute_shirt"),
            equip("jute_pants"),
            equip("jute_gloves"),
            equip("jute_hat"),
            equip("rough_leather_tunic"),
            equip("rough_leather_pants"),
        ],
        rewards: [gold(2_000)],
    }),
    quest({
        id: "outfitter_foraging_10",
        name: "Apprentice Forager: Lv 10",
        steps: [level("foraging", 10), gather("jute", 480)],
        rewards: [gold(1_500), item("cobalt_sickle", "common"), xp("tailoring", 12_887)],
    }),
    quest({
        id: "outfitter_tailoring_10",
        name: "Apprentice Tailor: Lv 10",
        steps: [level("tailoring", 10), craft("jute_cloth", 110)],
        rewards: [gold(1_500), item("cobalt_needle", "common"), xp("hunting", 12_887)],
    }),
    quest({
        id: "outfitter_hunting_10",
        name: "Apprentice Hunter: Lv 10",
        steps: [level("hunting", 10), gather("rabbit_hide", 480)],
        rewards: [gold(1_500), item("cobalt_spear", "common"), xp("leatherworking", 12_887)],
    }),
    quest({
        id: "outfitter_leatherworking_10",
        name: "Apprentice Tanner: Lv 10",
        steps: [level("leatherworking", 10), craft("rough_leather", 110)],
        rewards: [gold(1_500), item("cobalt_leather_knife", "common"), xp("foraging", 24_751)],
    }),
];

const OUTFITTER_JOURNEYMAN = [
    quest({
        id: "outfitter_gate_2",
        name: "Wider Wilds",
        description: "Tier 2 is open. Put your new tools to work on Hemp and Deer Hide.",
        steps: [gather("hemp", 200), gather("deer_hide", 200), craft("hemp_cloth", 40), craft("soft_leather", 40)],
        rewards: [gold(25_000)],
    }),
    quest({
        id: "outfitter_foraging_13",
        name: "Journeyman Forager: Lv 13",
        steps: [level("foraging", 13), gather("hemp", 460)],
        rewards: [gold(3_000), xp("tailoring", 24_751)],
    }),
    quest({
        id: "outfitter_tailoring_13",
        name: "Journeyman Tailor: Lv 13",
        steps: [level("tailoring", 13), craft("hemp_cloth", 110)],
        rewards: [gold(3_000), xp("hunting", 24_751)],
    }),
    quest({
        id: "outfitter_hunting_13",
        name: "Journeyman Hunter: Lv 13",
        steps: [level("hunting", 13), gather("deer_hide", 460)],
        rewards: [gold(3_000), xp("leatherworking", 24_751)],
    }),
    quest({
        id: "outfitter_leatherworking_13",
        name: "Journeyman Tanner: Lv 13",
        steps: [level("leatherworking", 13), craft("soft_leather", 110)],
        rewards: [gold(3_000), xp("foraging", 47_311)],
    }),
    quest({
        id: "outfitter_foraging_16",
        name: "Journeyman Forager: Lv 16",
        steps: [level("foraging", 16), gather("hemp", 880)],
        rewards: [gold(6_000), item("cobalt_shears", "common"), xp("tailoring", 47_311)],
    }),
    quest({
        id: "outfitter_tailoring_16",
        name: "Journeyman Tailor: Lv 16",
        steps: [level("tailoring", 16), craft("hemp_cloth", 200)],
        rewards: [gold(6_000), item("cobalt_thimble", "common"), xp("hunting", 47_311)],
    }),
    quest({
        id: "outfitter_hunting_16",
        name: "Journeyman Hunter: Lv 16",
        steps: [level("hunting", 16), gather("deer_hide", 880)],
        rewards: [gold(6_000), item("cobalt_skinning_knife", "common"), xp("leatherworking", 47_311)],
    }),
    quest({
        id: "outfitter_leatherworking_16",
        name: "Journeyman Tanner: Lv 16",
        steps: [level("leatherworking", 16), craft("soft_leather", 200)],
        rewards: [gold(6_000), item("cobalt_awl", "common"), xp("foraging", 114_986)],
    }),
    quest({
        id: "outfitter_fortune_2",
        name: "Keen Eye",
        description: "Luck favours the patient. Find rare Hemp and Deer Hide.",
        steps: [gather("hemp", 5, "rare"), gather("deer_hide", 5, "rare")],
        rewards: [gold(25_000)],
    }),
    quest({
        id: "outfitter_foraging_20",
        name: "Journeyman Forager: Lv 20",
        steps: [level("foraging", 20), gather("hemp", 2_100)],
        rewards: [gold(14_000), xp("tailoring", 114_986)],
    }),
    quest({
        id: "outfitter_tailoring_20",
        name: "Journeyman Tailor: Lv 20",
        steps: [level("tailoring", 20), craft("hemp_cloth", 490)],
        rewards: [gold(14_000), xp("hunting", 114_986)],
    }),
    quest({
        id: "outfitter_hunting_20",
        name: "Journeyman Hunter: Lv 20",
        steps: [level("hunting", 20), gather("deer_hide", 2_100)],
        rewards: [gold(14_000), xp("leatherworking", 114_986)],
    }),
    quest({
        id: "outfitter_leatherworking_20",
        name: "Journeyman Tanner: Lv 20",
        steps: [level("leatherworking", 20), craft("soft_leather", 490)],
        rewards: [gold(14_000), xp("foraging", 264_627)],
    }),
    quest({
        id: "outfitter_set_2",
        name: "Hemp and Soft Leather Outfit",
        description: "Stitch and equip a full tier 2 outfit.",
        steps: [
            equip("hemp_shirt"),
            equip("hemp_pants"),
            equip("hemp_gloves"),
            equip("hemp_hat"),
            equip("soft_leather_tunic"),
            equip("soft_leather_pants"),
        ],
        rewards: [gold(25_000)],
    }),
    quest({
        id: "outfitter_foraging_25",
        name: "Journeyman Forager: Lv 25",
        steps: [level("foraging", 25), gather("hemp", 4_900)],
        rewards: [gold(33_000), item("obsidian_sickle", "common"), xp("tailoring", 264_627)],
    }),
    quest({
        id: "outfitter_tailoring_25",
        name: "Journeyman Tailor: Lv 25",
        steps: [level("tailoring", 25), craft("hemp_cloth", 1_100)],
        rewards: [gold(33_000), item("obsidian_needle", "common"), xp("hunting", 264_627)],
    }),
    quest({
        id: "outfitter_hunting_25",
        name: "Journeyman Hunter: Lv 25",
        steps: [level("hunting", 25), gather("deer_hide", 4_900)],
        rewards: [gold(33_000), item("obsidian_spear", "common"), xp("leatherworking", 264_627)],
    }),
    quest({
        id: "outfitter_leatherworking_25",
        name: "Journeyman Tanner: Lv 25",
        steps: [level("leatherworking", 25), craft("soft_leather", 1_100)],
        rewards: [gold(33_000), item("obsidian_leather_knife", "common"), xp("foraging", 245_719)],
    }),
];

const OUTFITTER_ARTISAN = [
    quest({
        id: "outfitter_gate_3",
        name: "Into the Fields",
        description: "Tier 3 is open. Put your new tools to work on Flax and Boar Hide.",
        steps: [gather("flax", 300), gather("boar_hide", 300), craft("flax_cloth", 60), craft("sturdy_leather", 60)],
        rewards: [gold(175_000)],
    }),
    quest({
        id: "outfitter_foraging_28",
        name: "Artisan Forager: Lv 28",
        steps: [level("foraging", 28), gather("flax", 3_000)],
        rewards: [gold(35_000), xp("tailoring", 245_719)],
    }),
    quest({
        id: "outfitter_tailoring_28",
        name: "Artisan Tailor: Lv 28",
        steps: [level("tailoring", 28), craft("flax_cloth", 700)],
        rewards: [gold(35_000), xp("hunting", 245_719)],
    }),
    quest({
        id: "outfitter_hunting_28",
        name: "Artisan Hunter: Lv 28",
        steps: [level("hunting", 28), gather("boar_hide", 3_000)],
        rewards: [gold(35_000), xp("leatherworking", 245_719)],
    }),
    quest({
        id: "outfitter_leatherworking_28",
        name: "Artisan Tanner: Lv 28",
        steps: [level("leatherworking", 28), craft("sturdy_leather", 700)],
        rewards: [gold(35_000), xp("foraging", 458_139)],
    }),
    quest({
        id: "outfitter_foraging_32",
        name: "Artisan Forager: Lv 32",
        steps: [level("foraging", 32), gather("flax", 5_700)],
        rewards: [gold(65_000), xp("tailoring", 458_139)],
    }),
    quest({
        id: "outfitter_tailoring_32",
        name: "Artisan Tailor: Lv 32",
        steps: [level("tailoring", 32), craft("flax_cloth", 1_300)],
        rewards: [gold(65_000), xp("hunting", 458_139)],
    }),
    quest({
        id: "outfitter_hunting_32",
        name: "Artisan Hunter: Lv 32",
        steps: [level("hunting", 32), gather("boar_hide", 5_700)],
        rewards: [gold(65_000), xp("leatherworking", 458_139)],
    }),
    quest({
        id: "outfitter_leatherworking_32",
        name: "Artisan Tanner: Lv 32",
        steps: [level("leatherworking", 32), craft("sturdy_leather", 1_300)],
        rewards: [gold(65_000), xp("foraging", 640_580)],
    }),
    quest({
        id: "outfitter_foraging_36",
        name: "Artisan Forager: Lv 36",
        steps: [level("foraging", 36), gather("flax", 7_900)],
        rewards: [gold(90_000), item("obsidian_shears", "rare"), xp("tailoring", 640_580)],
    }),
    quest({
        id: "outfitter_tailoring_36",
        name: "Artisan Tailor: Lv 36",
        steps: [level("tailoring", 36), craft("flax_cloth", 1_800)],
        rewards: [gold(90_000), item("obsidian_thimble", "rare"), xp("hunting", 640_580)],
    }),
    quest({
        id: "outfitter_hunting_36",
        name: "Artisan Hunter: Lv 36",
        steps: [level("hunting", 36), gather("boar_hide", 7_900)],
        rewards: [gold(90_000), item("obsidian_skinning_knife", "rare"), xp("leatherworking", 640_580)],
    }),
    quest({
        id: "outfitter_leatherworking_36",
        name: "Artisan Tanner: Lv 36",
        steps: [level("leatherworking", 36), craft("sturdy_leather", 1_800)],
        rewards: [gold(90_000), item("obsidian_awl", "rare"), xp("foraging", 862_057)],
    }),
    quest({
        id: "outfitter_fortune_3",
        name: "Rare Threads",
        description: "Luck favours the patient. Find epic Flax and Boar Hide.",
        steps: [gather("flax", 1, "epic"), gather("boar_hide", 1, "epic")],
        rewards: [gold(175_000)],
    }),
    quest({
        id: "outfitter_foraging_40",
        name: "Artisan Forager: Lv 40",
        steps: [level("foraging", 40), gather("flax", 11_000)],
        rewards: [gold(120_000), xp("tailoring", 862_057)],
    }),
    quest({
        id: "outfitter_tailoring_40",
        name: "Artisan Tailor: Lv 40",
        steps: [level("tailoring", 40), craft("flax_cloth", 2_500)],
        rewards: [gold(120_000), xp("hunting", 862_057)],
    }),
    quest({
        id: "outfitter_hunting_40",
        name: "Artisan Hunter: Lv 40",
        steps: [level("hunting", 40), gather("boar_hide", 11_000)],
        rewards: [gold(120_000), xp("leatherworking", 862_057)],
    }),
    quest({
        id: "outfitter_leatherworking_40",
        name: "Artisan Tanner: Lv 40",
        steps: [level("leatherworking", 40), craft("sturdy_leather", 2_500)],
        rewards: [gold(120_000), xp("foraging", 816_939)],
    }),
    quest({
        id: "outfitter_foraging_43",
        name: "Artisan Forager: Lv 43",
        steps: [level("foraging", 43), gather("flax", 10_000)],
        rewards: [gold(115_000), xp("tailoring", 816_939)],
    }),
    quest({
        id: "outfitter_tailoring_43",
        name: "Artisan Tailor: Lv 43",
        steps: [level("tailoring", 43), craft("flax_cloth", 2_300)],
        rewards: [gold(115_000), xp("hunting", 816_939)],
    }),
    quest({
        id: "outfitter_hunting_43",
        name: "Artisan Hunter: Lv 43",
        steps: [level("hunting", 43), gather("boar_hide", 10_000)],
        rewards: [gold(115_000), xp("leatherworking", 816_939)],
    }),
    quest({
        id: "outfitter_leatherworking_43",
        name: "Artisan Tanner: Lv 43",
        steps: [level("leatherworking", 43), craft("sturdy_leather", 2_300)],
        rewards: [gold(115_000), xp("foraging", 636_039)],
    }),
    quest({
        id: "outfitter_set_3",
        name: "Flax and Sturdy Leather Outfit",
        description: "Stitch and equip a full tier 3 outfit.",
        steps: [
            equip("flax_shirt"),
            equip("flax_pants"),
            equip("flax_gloves"),
            equip("flax_hat"),
            equip("sturdy_leather_tunic"),
            equip("sturdy_leather_pants"),
        ],
        rewards: [gold(175_000)],
    }),
    quest({
        id: "outfitter_foraging_45",
        name: "Artisan Forager: Lv 45",
        steps: [level("foraging", 45), gather("flax", 7_900)],
        rewards: [gold(95_000), item("rhodonite_sickle", "common"), xp("tailoring", 636_039)],
    }),
    quest({
        id: "outfitter_tailoring_45",
        name: "Artisan Tailor: Lv 45",
        steps: [level("tailoring", 45), craft("flax_cloth", 1_800)],
        rewards: [gold(95_000), item("rhodonite_needle", "common"), xp("hunting", 636_039)],
    }),
    quest({
        id: "outfitter_hunting_45",
        name: "Artisan Hunter: Lv 45",
        steps: [level("hunting", 45), gather("boar_hide", 7_900)],
        rewards: [gold(95_000), item("rhodonite_spear", "common"), xp("leatherworking", 636_039)],
    }),
    quest({
        id: "outfitter_leatherworking_45",
        name: "Artisan Tanner: Lv 45",
        steps: [level("leatherworking", 45), craft("sturdy_leather", 1_800)],
        rewards: [gold(95_000), item("rhodonite_leather_knife", "common"), xp("foraging", 1_105_479)],
    }),
];

const OUTFITTER_MASTER = [
    quest({
        id: "outfitter_gate_4",
        name: "Silk and Fang",
        description: "Tier 4 is open. Put your new tools to work on Silk and Wolf Hide.",
        steps: [gather("silk", 400), gather("wolf_hide", 400), craft("silk_cloth", 80), craft("hardened_leather", 80)],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "outfitter_foraging_48",
        name: "Master Forager: Lv 48",
        steps: [level("foraging", 48), gather("silk", 10_000)],
        rewards: [gold(190_000), xp("tailoring", 1_105_479)],
    }),
    quest({
        id: "outfitter_tailoring_48",
        name: "Master Tailor: Lv 48",
        steps: [level("tailoring", 48), craft("silk_cloth", 2_400)],
        rewards: [gold(190_000), xp("hunting", 1_105_479)],
    }),
    quest({
        id: "outfitter_hunting_48",
        name: "Master Hunter: Lv 48",
        steps: [level("hunting", 48), gather("wolf_hide", 10_000)],
        rewards: [gold(190_000), xp("leatherworking", 1_105_479)],
    }),
    quest({
        id: "outfitter_leatherworking_48",
        name: "Master Tanner: Lv 48",
        steps: [level("leatherworking", 48), craft("hardened_leather", 2_400)],
        rewards: [gold(190_000), xp("foraging", 1_787_902)],
    }),
    quest({
        id: "outfitter_foraging_52",
        name: "Master Forager: Lv 52",
        steps: [level("foraging", 52), gather("silk", 17_000)],
        rewards: [gold(300_000), xp("tailoring", 1_787_902)],
    }),
    quest({
        id: "outfitter_tailoring_52",
        name: "Master Tailor: Lv 52",
        steps: [level("tailoring", 52), craft("silk_cloth", 3_800)],
        rewards: [gold(300_000), xp("hunting", 1_787_902)],
    }),
    quest({
        id: "outfitter_hunting_52",
        name: "Master Hunter: Lv 52",
        steps: [level("hunting", 52), gather("wolf_hide", 17_000)],
        rewards: [gold(300_000), xp("leatherworking", 1_787_902)],
    }),
    quest({
        id: "outfitter_leatherworking_52",
        name: "Master Tanner: Lv 52",
        steps: [level("leatherworking", 52), craft("hardened_leather", 3_800)],
        rewards: [gold(300_000), xp("foraging", 2_192_191)],
    }),
    quest({
        id: "outfitter_foraging_56",
        name: "Master Forager: Lv 56",
        steps: [level("foraging", 56), gather("silk", 20_000)],
        rewards: [gold(370_000), xp("tailoring", 2_192_191)],
    }),
    quest({
        id: "outfitter_tailoring_56",
        name: "Master Tailor: Lv 56",
        steps: [level("tailoring", 56), craft("silk_cloth", 4_700)],
        rewards: [gold(370_000), xp("hunting", 2_192_191)],
    }),
    quest({
        id: "outfitter_hunting_56",
        name: "Master Hunter: Lv 56",
        steps: [level("hunting", 56), gather("wolf_hide", 20_000)],
        rewards: [gold(370_000), xp("leatherworking", 2_192_191)],
    }),
    quest({
        id: "outfitter_leatherworking_56",
        name: "Master Tanner: Lv 56",
        steps: [level("leatherworking", 56), craft("hardened_leather", 4_700)],
        rewards: [gold(370_000), xp("foraging", 2_648_364)],
    }),
    quest({
        id: "outfitter_fortune_4",
        name: "Hunter's Luck",
        description: "Luck favours the patient. Find epic Silk and Wolf Hide.",
        steps: [gather("silk", 1, "epic"), gather("wolf_hide", 1, "epic")],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "outfitter_foraging_60",
        name: "Master Forager: Lv 60",
        steps: [level("foraging", 60), gather("silk", 25_000)],
        rewards: [gold(450_000), item("rhodonite_shears", "rare"), xp("tailoring", 2_648_364)],
    }),
    quest({
        id: "outfitter_tailoring_60",
        name: "Master Tailor: Lv 60",
        steps: [level("tailoring", 60), craft("silk_cloth", 5_700)],
        rewards: [gold(450_000), item("rhodonite_thimble", "rare"), xp("hunting", 2_648_364)],
    }),
    quest({
        id: "outfitter_hunting_60",
        name: "Master Hunter: Lv 60",
        steps: [level("hunting", 60), gather("wolf_hide", 25_000)],
        rewards: [gold(450_000), item("rhodonite_skinning_knife", "rare"), xp("leatherworking", 2_648_364)],
    }),
    quest({
        id: "outfitter_leatherworking_60",
        name: "Master Tanner: Lv 60",
        steps: [level("leatherworking", 60), craft("hardened_leather", 5_700)],
        rewards: [gold(450_000), item("rhodonite_awl", "rare"), xp("foraging", 3_158_738)],
    }),
    quest({
        id: "outfitter_foraging_64",
        name: "Master Forager: Lv 64",
        steps: [level("foraging", 64), gather("silk", 29_000)],
        rewards: [gold(535_000), xp("tailoring", 3_158_738)],
    }),
    quest({
        id: "outfitter_tailoring_64",
        name: "Master Tailor: Lv 64",
        steps: [level("tailoring", 64), craft("silk_cloth", 6_700)],
        rewards: [gold(535_000), xp("hunting", 3_158_738)],
    }),
    quest({
        id: "outfitter_hunting_64",
        name: "Master Hunter: Lv 64",
        steps: [level("hunting", 64), gather("wolf_hide", 29_000)],
        rewards: [gold(535_000), xp("leatherworking", 3_158_738)],
    }),
    quest({
        id: "outfitter_leatherworking_64",
        name: "Master Tanner: Lv 64",
        steps: [level("leatherworking", 64), craft("hardened_leather", 6_700)],
        rewards: [gold(535_000), xp("foraging", 2_737_864)],
    }),
    quest({
        id: "outfitter_foraging_67",
        name: "Master Forager: Lv 67",
        steps: [level("foraging", 67), gather("silk", 25_000)],
        rewards: [gold(465_000), xp("tailoring", 2_737_864)],
    }),
    quest({
        id: "outfitter_tailoring_67",
        name: "Master Tailor: Lv 67",
        steps: [level("tailoring", 67), craft("silk_cloth", 5_900)],
        rewards: [gold(465_000), xp("hunting", 2_737_864)],
    }),
    quest({
        id: "outfitter_hunting_67",
        name: "Master Hunter: Lv 67",
        steps: [level("hunting", 67), gather("wolf_hide", 25_000)],
        rewards: [gold(465_000), xp("leatherworking", 2_737_864)],
    }),
    quest({
        id: "outfitter_leatherworking_67",
        name: "Master Tanner: Lv 67",
        steps: [level("leatherworking", 67), craft("hardened_leather", 5_900)],
        rewards: [gold(465_000), xp("foraging", 3_081_288)],
    }),
    quest({
        id: "outfitter_set_4",
        name: "Silk and Hardened Leather Outfit",
        description: "Stitch and equip a full tier 4 outfit.",
        steps: [
            equip("silk_shirt"),
            equip("silk_pants"),
            equip("silk_gloves"),
            equip("silk_hat"),
            equip("hardened_leather_tunic"),
            equip("hardened_leather_pants"),
        ],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "outfitter_foraging_70",
        name: "Master Forager: Lv 70",
        steps: [level("foraging", 70), gather("silk", 29_000)],
        rewards: [gold(525_000), item("magmite_sickle", "uncommon"), xp("tailoring", 3_081_288)],
    }),
    quest({
        id: "outfitter_tailoring_70",
        name: "Master Tailor: Lv 70",
        steps: [level("tailoring", 70), craft("silk_cloth", 6_600)],
        rewards: [gold(525_000), item("magmite_needle", "uncommon"), xp("hunting", 3_081_288)],
    }),
    quest({
        id: "outfitter_hunting_70",
        name: "Master Hunter: Lv 70",
        steps: [level("hunting", 70), gather("wolf_hide", 29_000)],
        rewards: [gold(525_000), item("magmite_spear", "uncommon"), xp("leatherworking", 3_081_288)],
    }),
    quest({
        id: "outfitter_leatherworking_70",
        name: "Master Tanner: Lv 70",
        steps: [level("leatherworking", 70), craft("hardened_leather", 6_600)],
        rewards: [gold(525_000), item("magmite_leather_knife", "uncommon"), xp("foraging", 4_686_440)],
    }),
];

const OUTFITTER_GRANDMASTER = [
    quest({
        id: "outfitter_gate_5",
        name: "The Primal Hunt",
        description: "Tier 5 is open. Put your new tools to work on Spider Silk and Bear Hide.",
        steps: [
            gather("spider_silk", 500),
            gather("bear_hide", 500),
            craft("spider_silk_cloth", 100),
            craft("primal_leather", 100),
        ],
        rewards: [gold(3_200_000)],
    }),
    quest({
        id: "outfitter_foraging_74",
        name: "Grandmaster Forager: Lv 74",
        steps: [level("foraging", 74), gather("spider_silk", 35_000)],
        rewards: [gold(950_000), xp("tailoring", 4_686_440)],
    }),
    quest({
        id: "outfitter_tailoring_74",
        name: "Grandmaster Tailor: Lv 74",
        steps: [level("tailoring", 74), craft("spider_silk_cloth", 8_000)],
        rewards: [gold(950_000), xp("hunting", 4_686_440)],
    }),
    quest({
        id: "outfitter_hunting_74",
        name: "Grandmaster Hunter: Lv 74",
        steps: [level("hunting", 74), gather("bear_hide", 35_000)],
        rewards: [gold(950_000), xp("leatherworking", 4_686_440)],
    }),
    quest({
        id: "outfitter_leatherworking_74",
        name: "Grandmaster Tanner: Lv 74",
        steps: [level("leatherworking", 74), craft("primal_leather", 8_000)],
        rewards: [gold(950_000), xp("foraging", 5_403_882)],
    }),
    quest({
        id: "outfitter_foraging_78",
        name: "Grandmaster Forager: Lv 78",
        steps: [level("foraging", 78), gather("spider_silk", 40_000)],
        rewards: [gold(1_100_000), xp("tailoring", 5_403_882)],
    }),
    quest({
        id: "outfitter_tailoring_78",
        name: "Grandmaster Tailor: Lv 78",
        steps: [level("tailoring", 78), craft("spider_silk_cloth", 9_200)],
        rewards: [gold(1_100_000), xp("hunting", 5_403_882)],
    }),
    quest({
        id: "outfitter_hunting_78",
        name: "Grandmaster Hunter: Lv 78",
        steps: [level("hunting", 78), gather("bear_hide", 40_000)],
        rewards: [gold(1_100_000), xp("leatherworking", 5_403_882)],
    }),
    quest({
        id: "outfitter_leatherworking_78",
        name: "Grandmaster Tanner: Lv 78",
        steps: [level("leatherworking", 78), craft("primal_leather", 9_200)],
        rewards: [gold(1_100_000), xp("foraging", 6_185_230)],
    }),
    quest({
        id: "outfitter_foraging_82",
        name: "Grandmaster Forager: Lv 82",
        steps: [level("foraging", 82), gather("spider_silk", 46_000)],
        rewards: [gold(1_250_000), xp("tailoring", 6_185_230)],
    }),
    quest({
        id: "outfitter_tailoring_82",
        name: "Grandmaster Tailor: Lv 82",
        steps: [level("tailoring", 82), craft("spider_silk_cloth", 11_000)],
        rewards: [gold(1_250_000), xp("hunting", 6_185_230)],
    }),
    quest({
        id: "outfitter_hunting_82",
        name: "Grandmaster Hunter: Lv 82",
        steps: [level("hunting", 82), gather("bear_hide", 46_000)],
        rewards: [gold(1_250_000), xp("leatherworking", 6_185_230)],
    }),
    quest({
        id: "outfitter_leatherworking_82",
        name: "Grandmaster Tanner: Lv 82",
        steps: [level("leatherworking", 82), craft("primal_leather", 11_000)],
        rewards: [gold(1_250_000), xp("foraging", 7_032_510)],
    }),
    quest({
        id: "outfitter_fortune_5",
        name: "Prized Pelts",
        description: "Luck favours the patient. Find epic Spider Silk and Bear Hide.",
        steps: [gather("spider_silk", 1, "epic"), gather("bear_hide", 1, "epic")],
        rewards: [gold(3_200_000)],
    }),
    quest({
        id: "outfitter_foraging_86",
        name: "Grandmaster Forager: Lv 86",
        steps: [level("foraging", 86), gather("spider_silk", 52_000)],
        rewards: [gold(1_450_000), item("magmite_shears", "rare"), xp("tailoring", 7_032_510)],
    }),
    quest({
        id: "outfitter_tailoring_86",
        name: "Grandmaster Tailor: Lv 86",
        steps: [level("tailoring", 86), craft("spider_silk_cloth", 12_000)],
        rewards: [gold(1_450_000), item("magmite_thimble", "rare"), xp("hunting", 7_032_510)],
    }),
    quest({
        id: "outfitter_hunting_86",
        name: "Grandmaster Hunter: Lv 86",
        steps: [level("hunting", 86), gather("bear_hide", 52_000)],
        rewards: [gold(1_450_000), item("magmite_skinning_knife", "rare"), xp("leatherworking", 7_032_510)],
    }),
    quest({
        id: "outfitter_leatherworking_86",
        name: "Grandmaster Tanner: Lv 86",
        steps: [level("leatherworking", 86), craft("primal_leather", 12_000)],
        rewards: [gold(1_450_000), item("magmite_awl", "rare"), xp("foraging", 7_947_703)],
    }),
    quest({
        id: "outfitter_foraging_90",
        name: "Grandmaster Forager: Lv 90",
        steps: [level("foraging", 90), gather("spider_silk", 59_000)],
        rewards: [gold(1_600_000), xp("tailoring", 7_947_703)],
    }),
    quest({
        id: "outfitter_tailoring_90",
        name: "Grandmaster Tailor: Lv 90",
        steps: [level("tailoring", 90), craft("spider_silk_cloth", 14_000)],
        rewards: [gold(1_600_000), xp("hunting", 7_947_703)],
    }),
    quest({
        id: "outfitter_hunting_90",
        name: "Grandmaster Hunter: Lv 90",
        steps: [level("hunting", 90), gather("bear_hide", 59_000)],
        rewards: [gold(1_600_000), xp("leatherworking", 7_947_703)],
    }),
    quest({
        id: "outfitter_leatherworking_90",
        name: "Grandmaster Tanner: Lv 90",
        steps: [level("leatherworking", 90), craft("primal_leather", 14_000)],
        rewards: [gold(1_600_000), xp("foraging", 8_932_758)],
    }),
    quest({
        id: "outfitter_foraging_94",
        name: "Grandmaster Forager: Lv 94",
        steps: [level("foraging", 94), gather("spider_silk", 66_000)],
        rewards: [gold(1_800_000), xp("tailoring", 8_932_758)],
    }),
    quest({
        id: "outfitter_tailoring_94",
        name: "Grandmaster Tailor: Lv 94",
        steps: [level("tailoring", 94), craft("spider_silk_cloth", 15_000)],
        rewards: [gold(1_800_000), xp("hunting", 8_932_758)],
    }),
    quest({
        id: "outfitter_hunting_94",
        name: "Grandmaster Hunter: Lv 94",
        steps: [level("hunting", 94), gather("bear_hide", 66_000)],
        rewards: [gold(1_800_000), xp("leatherworking", 8_932_758)],
    }),
    quest({
        id: "outfitter_leatherworking_94",
        name: "Grandmaster Tanner: Lv 94",
        steps: [level("leatherworking", 94), craft("primal_leather", 15_000)],
        rewards: [gold(1_800_000), xp("foraging", 12_660_696)],
    }),
    quest({
        id: "outfitter_set_5",
        name: "Spider Silk and Primal Leather Outfit",
        description: "Stitch and equip a full tier 5 outfit.",
        steps: [
            equip("spider_silk_shirt"),
            equip("spider_silk_pants"),
            equip("spider_silk_gloves"),
            equip("spider_silk_hat"),
            equip("primal_leather_tunic"),
            equip("primal_leather_pants"),
        ],
        rewards: [gold(3_200_000)],
    }),
    quest({
        id: "outfitter_foraging_99",
        name: "Grandmaster Forager: Lv 99",
        steps: [level("foraging", 99), gather("spider_silk", 94_000)],
        rewards: [gold(2_600_000), item("magmite_sickle", "epic"), xp("tailoring", 12_660_696)],
    }),
    quest({
        id: "outfitter_tailoring_99",
        name: "Grandmaster Tailor: Lv 99",
        steps: [level("tailoring", 99), craft("spider_silk_cloth", 22_000)],
        rewards: [gold(2_600_000), item("magmite_needle", "epic"), xp("hunting", 12_660_696)],
    }),
    quest({
        id: "outfitter_hunting_99",
        name: "Grandmaster Hunter: Lv 99",
        steps: [level("hunting", 99), gather("bear_hide", 94_000)],
        rewards: [gold(2_600_000), item("magmite_spear", "epic"), xp("leatherworking", 12_660_696)],
    }),
    quest({
        id: "outfitter_leatherworking_99",
        name: "Grandmaster Tanner: Lv 99",
        steps: [level("leatherworking", 99), craft("primal_leather", 22_000)],
        rewards: [gold(2_600_000), item("magmite_leather_knife", "epic")],
    }),
];

const OUTFITTER_FINALE = [
    quest({
        id: "epic_outfit",
        name: "Epic Outfit",
        description: "Dressed to impress. Equip a full Epic Spider Silk outfit.",
        steps: [
            equip("spider_silk_shirt", "epic"),
            equip("spider_silk_pants", "epic"),
            equip("spider_silk_gloves", "epic"),
            equip("spider_silk_hat", "epic"),
        ],
        rewards: [gold(5_000_000)],
    }),
    quest({
        id: "legend_of_the_wilds",
        name: "Legend of the Wilds",
        description: "The rarest finds in the wild. Gather Legendary Spider Silk and hunt a Legendary Bear Hide.",
        steps: [gather("spider_silk", 1, "legendary"), gather("bear_hide", 1, "legendary")],
        rewards: [gold(10_000_000), item("spider_silk_cloth", "legendary", 2)],
    }),
    quest({
        id: "mythical_find",
        name: "Mythical Find",
        description: "Some say it doesn't exist. Gather a single strand of Mythical Spider Silk.",
        steps: [gather("spider_silk", 1, "mythical")],
        rewards: [gold(10_000_000)],
    }),
];

const JEWELER_APPRENTICE = [
    quest({
        id: "jeweler_first_cut",
        name: "Rough Cut",
        description: "A raw gem hides its shine. Mine a Quartz Vein and cut the stones you find.",
        steps: [gather("quartz", 10), craft("cut_quartz", 5)],
        rewards: [gold(500), xp("jewelcrafting", 735)],
    }),
    quest({
        id: "jeweler_5",
        name: "Apprentice Jeweler: Lv 5",
        steps: [level("jewelcrafting", 5), craft("cut_quartz", 6)],
        rewards: [gold(500), item("iron_file", "common"), xp("jewelcrafting", 12_887)],
    }),
    quest({
        id: "jeweler_ring_1",
        name: "Quartz Ringmaker",
        description: "Set your cut stones. Craft a few Quartz Rings and equip one.",
        steps: [craft("quartz_ring", 3), equip("quartz_ring")],
        rewards: [gold(500)],
    }),
    quest({
        id: "jeweler_10",
        name: "Apprentice Jeweler: Lv 10",
        steps: [level("jewelcrafting", 10), craft("cut_quartz", 110)],
        rewards: [gold(1_500), item("tanzanite_ring", "common"), xp("jewelcrafting", 24_751)],
    }),
];

const JEWELER_JOURNEYMAN = [
    quest({
        id: "jeweler_gate_2",
        name: "Deep Blue",
        description: "Tier 2 is open. Mine Tanzanite, cut it and set your first Tanzanite Ring.",
        steps: [gather("tanzanite", 200), craft("cut_tanzanite", 40), craft("tanzanite_ring", 1)],
        rewards: [gold(6_250)],
    }),
    quest({
        id: "jeweler_13",
        name: "Journeyman Jeweler: Lv 13",
        steps: [level("jewelcrafting", 13), craft("cut_tanzanite", 110)],
        rewards: [gold(3_000), xp("jewelcrafting", 47_311)],
    }),
    quest({
        id: "jeweler_16",
        name: "Journeyman Jeweler: Lv 16",
        steps: [level("jewelcrafting", 16), craft("cut_tanzanite", 200)],
        rewards: [gold(6_000), item("cobalt_file", "common"), xp("jewelcrafting", 114_986)],
    }),
    quest({
        id: "jeweler_fortune_2",
        name: "Clear Stones",
        description: "A good eye finds the best stones. Mine rare Tanzanite.",
        steps: [gather("tanzanite", 5, "rare")],
        rewards: [gold(6_250)],
    }),
    quest({
        id: "jeweler_20",
        name: "Journeyman Jeweler: Lv 20",
        steps: [level("jewelcrafting", 20), craft("cut_tanzanite", 490)],
        rewards: [gold(14_000), xp("jewelcrafting", 264_627)],
    }),
    quest({
        id: "jeweler_ring_2",
        name: "Tanzanite Ringmaker",
        description: "Set your cut stones. Craft a few Tanzanite Rings and equip one.",
        steps: [craft("tanzanite_ring", 3), equip("tanzanite_ring")],
        rewards: [gold(6_250)],
    }),
    quest({
        id: "jeweler_25",
        name: "Journeyman Jeweler: Lv 25",
        steps: [level("jewelcrafting", 25), craft("cut_tanzanite", 1_100)],
        rewards: [gold(33_000), item("amethyst_ring", "common"), xp("jewelcrafting", 245_719)],
    }),
];

const JEWELER_ARTISAN = [
    quest({
        id: "jeweler_gate_3",
        name: "Violet Seams",
        description: "Tier 3 is open. Work the Amethyst veins and put the stones to use.",
        steps: [gather("amethyst", 300), craft("cut_amethyst", 60), craft("amethyst_ring", 1)],
        rewards: [gold(43_750)],
    }),
    quest({
        id: "jeweler_28",
        name: "Artisan Jeweler: Lv 28",
        steps: [level("jewelcrafting", 28), craft("cut_amethyst", 700)],
        rewards: [gold(35_000), xp("jewelcrafting", 458_139)],
    }),
    quest({
        id: "jeweler_32",
        name: "Artisan Jeweler: Lv 32",
        steps: [level("jewelcrafting", 32), craft("cut_amethyst", 1_300)],
        rewards: [gold(65_000), xp("jewelcrafting", 640_580)],
    }),
    quest({
        id: "jeweler_36",
        name: "Artisan Jeweler: Lv 36",
        steps: [level("jewelcrafting", 36), craft("cut_amethyst", 1_800)],
        rewards: [gold(90_000), item("obsidian_file", "rare"), xp("jewelcrafting", 862_057)],
    }),
    quest({
        id: "jeweler_fortune_3",
        name: "Flawless Violet",
        description: "Almost every stone has a flaw. Find an Epic Amethyst without one.",
        steps: [gather("amethyst", 1, "epic")],
        rewards: [gold(43_750)],
    }),
    quest({
        id: "jeweler_40",
        name: "Artisan Jeweler: Lv 40",
        steps: [level("jewelcrafting", 40), craft("cut_amethyst", 2_500)],
        rewards: [gold(120_000), xp("jewelcrafting", 816_939)],
    }),
    quest({
        id: "jeweler_43",
        name: "Artisan Jeweler: Lv 43",
        steps: [level("jewelcrafting", 43), craft("cut_amethyst", 2_300)],
        rewards: [gold(115_000), xp("jewelcrafting", 636_039)],
    }),
    quest({
        id: "jeweler_ring_3",
        name: "Amethyst Ringmaker",
        description: "Set your cut stones. Craft a few Amethyst Rings and equip one.",
        steps: [craft("amethyst_ring", 3), equip("amethyst_ring")],
        rewards: [gold(43_750)],
    }),
    quest({
        id: "jeweler_45",
        name: "Artisan Jeweler: Lv 45",
        steps: [level("jewelcrafting", 45), craft("cut_amethyst", 1_800)],
        rewards: [gold(95_000), item("kunzite_ring", "common"), xp("jewelcrafting", 1_105_479)],
    }),
];

const JEWELER_MASTER = [
    quest({
        id: "jeweler_gate_4",
        name: "Pink Fire",
        description: "Tier 4 is open. Kunzite is waiting further down.",
        steps: [gather("kunzite", 400), craft("cut_kunzite", 80), craft("kunzite_ring", 1)],
        rewards: [gold(200_000)],
    }),
    quest({
        id: "jeweler_48",
        name: "Master Jeweler: Lv 48",
        steps: [level("jewelcrafting", 48), craft("cut_kunzite", 2_400)],
        rewards: [gold(190_000), xp("jewelcrafting", 1_787_902)],
    }),
    quest({
        id: "jeweler_52",
        name: "Master Jeweler: Lv 52",
        steps: [level("jewelcrafting", 52), craft("cut_kunzite", 3_800)],
        rewards: [gold(300_000), xp("jewelcrafting", 2_192_191)],
    }),
    quest({
        id: "jeweler_56",
        name: "Master Jeweler: Lv 56",
        steps: [level("jewelcrafting", 56), craft("cut_kunzite", 4_700)],
        rewards: [gold(370_000), xp("jewelcrafting", 2_648_364)],
    }),
    quest({
        id: "jeweler_60",
        name: "Master Jeweler: Lv 60",
        steps: [level("jewelcrafting", 60), craft("cut_kunzite", 5_700)],
        rewards: [gold(450_000), item("rhodonite_file", "rare"), xp("jewelcrafting", 3_158_738)],
    }),
    quest({
        id: "jeweler_fortune_4",
        name: "Perfect Kunzite",
        description: "Keep digging until the vein gives up an Epic Kunzite.",
        steps: [gather("kunzite", 1, "epic")],
        rewards: [gold(200_000)],
    }),
    quest({
        id: "jeweler_64",
        name: "Master Jeweler: Lv 64",
        steps: [level("jewelcrafting", 64), craft("cut_kunzite", 6_700)],
        rewards: [gold(535_000), xp("jewelcrafting", 2_737_864)],
    }),
    quest({
        id: "jeweler_67",
        name: "Master Jeweler: Lv 67",
        steps: [level("jewelcrafting", 67), craft("cut_kunzite", 5_900)],
        rewards: [gold(465_000), xp("jewelcrafting", 3_081_288)],
    }),
    quest({
        id: "jeweler_ring_4",
        name: "Kunzite Ringmaker",
        description: "Set your cut stones. Craft a few Kunzite Rings and equip one.",
        steps: [craft("kunzite_ring", 3), equip("kunzite_ring")],
        rewards: [gold(200_000)],
    }),
    quest({
        id: "jeweler_70",
        name: "Master Jeweler: Lv 70",
        steps: [level("jewelcrafting", 70), craft("cut_kunzite", 6_600)],
        rewards: [gold(525_000), item("ruby_ring", "uncommon"), xp("jewelcrafting", 4_686_440)],
    }),
];

const JEWELER_GRANDMASTER = [
    quest({
        id: "jeweler_gate_5",
        name: "Heart of the Mountain",
        description: "Tier 5 is open. Bring up Ruby, the finest gem there is.",
        steps: [gather("ruby", 500), craft("cut_ruby", 100), craft("ruby_ring", 1)],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "jeweler_74",
        name: "Grandmaster Jeweler: Lv 74",
        steps: [level("jewelcrafting", 74), craft("cut_ruby", 8_000)],
        rewards: [gold(950_000), xp("jewelcrafting", 5_403_882)],
    }),
    quest({
        id: "jeweler_78",
        name: "Grandmaster Jeweler: Lv 78",
        steps: [level("jewelcrafting", 78), craft("cut_ruby", 9_200)],
        rewards: [gold(1_100_000), xp("jewelcrafting", 6_185_230)],
    }),
    quest({
        id: "jeweler_82",
        name: "Grandmaster Jeweler: Lv 82",
        steps: [level("jewelcrafting", 82), craft("cut_ruby", 11_000)],
        rewards: [gold(1_250_000), xp("jewelcrafting", 7_032_510)],
    }),
    quest({
        id: "jeweler_86",
        name: "Grandmaster Jeweler: Lv 86",
        steps: [level("jewelcrafting", 86), craft("cut_ruby", 12_000)],
        rewards: [gold(1_450_000), item("magmite_file", "rare"), xp("jewelcrafting", 7_947_703)],
    }),
    quest({
        id: "jeweler_fortune_5",
        name: "Blood Red",
        description: "Only the deepest Ruby shines like this. Find an Epic one.",
        steps: [gather("ruby", 1, "epic")],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "jeweler_90",
        name: "Grandmaster Jeweler: Lv 90",
        steps: [level("jewelcrafting", 90), craft("cut_ruby", 14_000)],
        rewards: [gold(1_600_000), xp("jewelcrafting", 8_932_758)],
    }),
    quest({
        id: "jeweler_94",
        name: "Grandmaster Jeweler: Lv 94",
        steps: [level("jewelcrafting", 94), craft("cut_ruby", 15_000)],
        rewards: [gold(1_800_000), xp("jewelcrafting", 12_660_696)],
    }),
    quest({
        id: "jeweler_ring_5",
        name: "Ruby Ringmaker",
        description: "Set your cut stones. Craft a few Ruby Rings and equip one.",
        steps: [craft("ruby_ring", 3), equip("ruby_ring")],
        rewards: [gold(800_000)],
    }),
    quest({
        id: "jeweler_99",
        name: "Grandmaster Jeweler: Lv 99",
        steps: [level("jewelcrafting", 99), craft("cut_ruby", 22_000)],
        rewards: [gold(2_600_000), item("ruby_ring", "epic")],
    }),
];

const JEWELER_FINALE = [
    quest({
        id: "epic_ring",
        name: "Epic Ring",
        description: "A ring fit for royalty. Equip an Epic Ruby Ring.",
        steps: [equip("ruby_ring", "epic")],
        rewards: [gold(1_250_000)],
    }),
    quest({
        id: "legendary_ring",
        name: "Ring of Legend",
        description: "Songs are written about rings like this. Craft a Legendary Ruby Ring.",
        steps: [craft("ruby_ring", 1, "legendary")],
        rewards: [gold(2_500_000), item("cut_ruby", "legendary", 2), item("magmite_bar", "legendary", 2)],
    }),
    quest({
        id: "mythical_ruby",
        name: "The Mythical Ruby",
        description: "Miners whisper about it, but few have seen one. Find a single Mythical Ruby.",
        steps: [gather("ruby", 1, "mythical")],
        rewards: [gold(2_500_000)],
    }),
];

const TOOLMAKER = [
    ...TOOLMAKER_PROLOGUE,
    ...TOOLMAKER_APPRENTICE,
    ...TOOLMAKER_JOURNEYMAN,
    ...TOOLMAKER_ARTISAN,
    ...TOOLMAKER_MASTER,
    ...TOOLMAKER_GRANDMASTER,
    ...TOOLMAKER_FINALE,
];

const OUTFITTER = [
    ...OUTFITTER_PROLOGUE,
    ...OUTFITTER_APPRENTICE,
    ...OUTFITTER_JOURNEYMAN,
    ...OUTFITTER_ARTISAN,
    ...OUTFITTER_MASTER,
    ...OUTFITTER_GRANDMASTER,
    ...OUTFITTER_FINALE,
];

const JEWELER = [
    ...JEWELER_APPRENTICE,
    ...JEWELER_JOURNEYMAN,
    ...JEWELER_ARTISAN,
    ...JEWELER_MASTER,
    ...JEWELER_GRANDMASTER,
    ...JEWELER_FINALE,
];

const chain = <Id extends QuestId>(entries: QuestEntry<Id>[], startsAfter?: QuestId): Quest[] =>
    entries.map((entry, i) => {
        const previous = i === 0 ? startsAfter : entries[i - 1].id;
        if (!previous) return entry;
        return { ...entry, requirments: [{ id: `claim_${previous}`, name: "Complete the previous quest", requirment: { type: "quest", questId: previous, amount: 1 } }] };
    });

const questIds = (quests: { id: QuestId }[]): QuestId[] => quests.map((q) => q.id);

export const TRACK_QUEST_IDS = {
    toolmaker: questIds(TOOLMAKER),
    outfitter: questIds(OUTFITTER),
    jeweler: questIds(JEWELER),
};

export type QuestTrackId = keyof typeof TRACK_QUEST_IDS;

export const QUEST_TRACK_IDS = Object.keys(TRACK_QUEST_IDS) as QuestTrackId[];

export type QuestId = (typeof TOOLMAKER)[number]["id"] | (typeof OUTFITTER)[number]["id"] | (typeof JEWELER)[number]["id"];

export const questTrack = (questId: QuestId): QuestTrackId | null =>
    QUEST_TRACK_IDS.find((track) => TRACK_QUEST_IDS[track].includes(questId)) ?? null;

export const QUEST_DEFS = Object.fromEntries(
    [...chain(TOOLMAKER), ...chain(OUTFITTER, TOOLMAKER[0].id), ...chain(JEWELER, "first_ring")].map((q) => [q.id, q]),
) as Record<QuestId, Quest>;
