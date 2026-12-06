export type RarityDef = {
  name: string;
  tier: number;
  color: string;
  odds: number;
};

export type CategoryDef = {
  name: string;
  type: "gathering" | "crafting";
  xpRate: number;
  baseProgress: number,
  baseQuality: number,
  baseYield: number,
  baseGatheringPoints: number,
};

const baseCategoryStats = {
  baseProgress: 10,
  baseQuality: 10,
  baseYield: 10,
  baseGatheringPoints: 150,
}

export type EquipmentStatsDef = {
  progress: number;
  quality: number;
  yield: number;
  gatheringPoints: number;
};

export type ResourceDef = {
  category: CategoryId;
  itemName: string;
  tier: number;  
  progressRequirement: number;
  qualityRequirement: number;
  yieldRequirement: number;
  vendorPrice: number;
};

export type ResourceId = keyof typeof RESOURCES;


export type GatheringGroupDef = {
  mainResource: ResourceId;
  name: string;
  levelRequirement: number;
  xpRequirement: number;
  secondary: Partial<Record<ResourceId, number>>;  
};


export const MAX_LEVEL = 99;
export const XP_CURVE = { firstLevelXp: 100, growth: 1.1 };

export const xpForLevel = (level: number): number => {
  if (level <= 1) return 0;
  const { firstLevelXp, growth } = XP_CURVE;
  return Math.floor((firstLevelXp * (growth ** (level - 1) - 1)) / (growth - 1));
};


export const levelForXp = (xp: number): number => {
  if (xp <= 0) return 1;
  const { firstLevelXp, growth } = XP_CURVE;

  const estimate = Math.floor(Math.log((xp * (growth - 1)) / firstLevelXp + 1) / Math.log(growth)) + 1;
  let level = Math.min(MAX_LEVEL, Math.max(1, estimate));

  while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) level++;
  while (level > 1 && xp < xpForLevel(level)) level--;
  return level;
};

export const calculateXp = (xpRate: number, itemTier: number, rarityTier: number, amount = 1): number =>
  xpRate * itemTier * rarityTier * amount;

export const unitSellPrice = (vendorPrice: number, tier: number): number => vendorPrice ** tier;

export const LISTING_TAX = 0.10;
export const listingFee = (unitPrice: number, quantity: number): number => Math.ceil(unitPrice * quantity * LISTING_TAX);

export const PRICE_RANGES = ["24h", "7d", "30d", "all"] as const;
export type PriceRange = (typeof PRICE_RANGES)[number];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const PRICE_RANGE_CONFIG: Record<PriceRange, { lookbackMs: number | null; bucketMs: number }> = {
    "24h": { lookbackMs: DAY_MS, bucketMs: HOUR_MS },
    "7d": { lookbackMs: 7 * DAY_MS, bucketMs: 6 * HOUR_MS },
    "30d": { lookbackMs: 30 * DAY_MS, bucketMs: DAY_MS },
    all: { lookbackMs: null, bucketMs: 7 * DAY_MS },
};

export const RARITIES = {
  common:    { name: "Common",    tier: 1, color: "#BDB2A0", odds: 1_000_000 },
  uncommon:  { name: "Uncommon",  tier: 2, color: "#8CC152", odds: 250_000 },
  rare:      { name: "Rare",      tier: 3, color: "#5DA9DB", odds: 50_000 },
  epic:      { name: "Epic",      tier: 4, color: "#B886E3", odds: 1000 },
  legendary: { name: "Legendary", tier: 5, color: "#F2C94C", odds: 10 },
  mythical:  { name: "Mythical",  tier: 6, color: "#F2647A", odds: 1 },
} satisfies Record<string, RarityDef>;
export type RarityId = keyof typeof RARITIES;

export const RARITY_LIST = (Object.entries(RARITIES) as [RarityId, RarityDef][])
  .map(([id, def]) => ({ id, ...def }))
  .sort((a, b) => a.tier - b.tier);


export type ActionDef = {
  name: string;
  yieldMultiplier: number;
  qualityMultiplier: number;
  progressMultiplier: number;
  gatheringPointCost: number;
  delaySeconds: number;
};

export const ACTIONS = {
  basic_strike:   { name: "Basic Strike",   yieldMultiplier: 1.3, qualityMultiplier: 0.6,  progressMultiplier: 2, gatheringPointCost: 20, delaySeconds: 0.5 },
  careful_strike: { name: "Careful Strike", yieldMultiplier: 1.5, qualityMultiplier: 1.5, progressMultiplier: 1.5, gatheringPointCost: 30, delaySeconds: 0.5 },
  bountiful_hit:  { name: "Bountiful Hit",  yieldMultiplier: 1, qualityMultiplier: 1,  progressMultiplier: 3, gatheringPointCost: 40, delaySeconds: 0.5 },
} satisfies Record<string, ActionDef>;

const REQUIREMENT_GROWTH = 1.4;
const REFERENCE_ACTION: keyof typeof ACTIONS = "careful_strike";

export const BALANCE = {
  requirements: { progress: 100, quality: 50, yield: 100, growth: REQUIREMENT_GROWTH },
  gear: {
    referenceAction: REFERENCE_ACTION,
    setStrength: { common: 0.18, uncommon: 0.23, rare: 0.32, epic: 0.48, legendary: 1 / REQUIREMENT_GROWTH, mythical: 1 } satisfies Record<RarityId, number>,
    spareActions: 1,
    gatheringPointsPerTier: 5,
    gatheringPointsRarityBonus: 0.2,
  },
  resourceVendorPrice: (tier: number) => tier + 1,
  toolVendorPrice: (tier: number) => tier * 3,
};

const tierRequirements = (tier: number) => {
  const { progress, quality, yield: yieldBase, growth } = BALANCE.requirements;
  const scale = growth ** (tier - 1);
  return {
    progressRequirement: Math.round(progress * scale),
    qualityRequirement: Math.round(quality * scale),
    yieldRequirement: Math.round(yieldBase * scale),
  };
};

const ceilToTenth = (n: number) => Math.ceil(n * 10 - 1e-9) / 10;

const gearStats = (tier: number, statScale: number): Record<RarityId, EquipmentStatsDef> => {
  const { progressRequirement, qualityRequirement, yieldRequirement } = tierRequirements(tier);
  const { referenceAction, setStrength, spareActions, gatheringPointsPerTier, gatheringPointsRarityBonus } = BALANCE.gear;
  const action = ACTIONS[referenceAction];
  const share = statScale / FULL_SET_STAT_UNITS;
  const setStat = (strength: number, requirement: number, multiplier: number, base: number) =>
    Math.max(0, (strength * requirement) / multiplier - base);

  return Object.fromEntries(
    RARITY_LIST.map(({ id, tier: rarityTier }) => {
      const strength = setStrength[id];
      const actionsToMax = Math.ceil(1 / strength - 1e-9);
      const setGatheringPoints = Math.max(
        (actionsToMax + spareActions) * action.gatheringPointCost - baseCategoryStats.baseGatheringPoints,
        gatheringPointsPerTier * tier * (1 + gatheringPointsRarityBonus * (rarityTier - 1)) * FULL_SET_STAT_UNITS,
      );
      return [id, {
        progress: ceilToTenth(setStat(strength, progressRequirement, action.progressMultiplier, baseCategoryStats.baseProgress) * share),
        quality: ceilToTenth(setStat(strength, qualityRequirement, action.qualityMultiplier, baseCategoryStats.baseQuality) * share),
        yield: ceilToTenth(setStat(strength, yieldRequirement, action.yieldMultiplier, baseCategoryStats.baseYield) * share),
        gatheringPoints: ceilToTenth(setGatheringPoints * share),
      }];
    }),
  ) as Record<RarityId, EquipmentStatsDef>;
};

const resource = (category: CategoryId, itemName: string, tier: number): ResourceDef => ({
  category, itemName, tier, ...tierRequirements(tier), vendorPrice: BALANCE.resourceVendorPrice(tier),
});

export const CATEGORIES = {
  mining:      { name: "Mining",      type: "gathering", xpRate: 10, ...baseCategoryStats },
  logging:     { name: "Logging",     type: "gathering", xpRate: 10, ...baseCategoryStats },
  foraging:    { name: "Foraging",    type: "gathering", xpRate: 10, ...baseCategoryStats },
  hunting:     { name: "Hunting",     type: "gathering", xpRate: 10, ...baseCategoryStats },
  smithing:    { name: "Smithing",    type: "crafting",  xpRate: 15, ...baseCategoryStats },
  woodworking: { name: "Woodworking", type: "crafting",  xpRate: 15, ...baseCategoryStats },
  tooling:     { name: "Tooling",     type: "crafting",  xpRate: 15, ...baseCategoryStats },
  tailoring:   { name: "Tailoring",   type: "crafting",  xpRate: 15, ...baseCategoryStats },
  leatherworking: { name: "Leatherworking", type: "crafting", xpRate: 15, ...baseCategoryStats },
} satisfies Record<string, CategoryDef>;
export type CategoryId = keyof typeof CATEGORIES;

export const EQUIPMENT_TYPES = {
  pickaxe:       { name: "Pickaxe" },
  axe:           { name: "Axe" },
  sickle:        { name: "Sickle" },
  spear:         { name: "Spear" },
  hammer:        { name: "Hammer" },
  saw:           { name: "Saw" },
  needle:        { name: "Needle" },
  leatherKnife:  { name: "Leather Knife" },
  lantern:       { name: "Lantern" },
  logHook:       { name: "Log Hook" },
  shears:        { name: "Shears" },
  skinningKnife: { name: "Skinning Knife" },
  tongs:         { name: "Tongs" },
  chisel:        { name: "Chisel" },
  file:          { name: "File" },
  thimble:       { name: "Thimble" },
  awl:           { name: "Awl" },
  head:     { name: "Head" },
  torso:    { name: "Torso" },
  legs:     { name: "Legs" },
  hands:    { name: "Hands" },
  feet:     { name: "Feet" },
  jewelry:  { name: "Jewelry" },
} satisfies Record<string, { name: string }>;
export type EquipmentTypeId = keyof typeof EQUIPMENT_TYPES;


export const RESOURCES = {
  iron:             resource("mining",      "Iron",            1),
  gold:             resource("mining",      "Gold",            2),
  diamond:          resource("mining",      "Diamond",         3),
  mossium:          resource("mining",      "Mossium",         4),
  magmite:          resource("mining",      "Magmite",         5),
  quartz:           resource("mining",      "Quartz",          1),
  clay:             resource("mining",      "Clay",            1),
  amethyst:         resource("mining",      "Amethyst",        2),
  coal:             resource("mining",      "Coal",            2),
  emerald:          resource("mining",      "Emerald",         3),
  ruby:             resource("mining",      "Ruby",            4),
  diamond_shard:    resource("mining",      "Diamond Shard",   5),

  pine_log:         resource("logging",     "Pine Log",        1),
  oak_log:          resource("logging",     "Oak Log",         2),
  maple_log:        resource("logging",     "Maple Log",       3),
  mahogany_log:     resource("logging",     "Mahogany Log",    4),
  redwood_log:      resource("logging",     "Redwood Log",     5),
  sticks:           resource("logging",     "Sticks",          1),
  pinecone:         resource("logging",     "Pinecone",        1),
  acorn:            resource("logging",     "Acorn",           2),
  maple_sap:        resource("logging",     "Maple Sap",       3),
  vines:            resource("logging",     "Vines",           4),
  ancient_seed:     resource("logging",     "Ancient Seed",    5),

  jute:             resource("foraging",    "Jute",            1),
  hemp:             resource("foraging",    "Hemp",            2),
  flax:             resource("foraging",    "Flax",            3),
  silk:             resource("foraging",    "Silk",            4),
  spider_silk:      resource("foraging",    "Spider Silk",     5),

  jute_cloth:       resource("tailoring",    "Jute Cloth",     1),
  hemp_cloth:       resource("tailoring",    "Hemp Cloth",     2),
  flax_cloth:       resource("tailoring",    "Flax Cloth",     3),
  silk_cloth:       resource("tailoring",    "Silk Cloth",     4),
  spider_silk_cloth:resource("tailoring",    "Spider Silk Cloth",5),

  rough_leather:    resource("leatherworking", "Rough Leather",    1),
  soft_leather:     resource("leatherworking", "Soft Leather",     2),
  sturdy_leather:   resource("leatherworking", "Sturdy Leather",   3),
  hardened_leather: resource("leatherworking", "Hardened Leather", 4),
  primal_leather:   resource("leatherworking", "Primal Leather",   5),

  seeds:            resource("foraging",    "Seeds",           1),
  moss:             resource("foraging",    "Moss",            1),
  hempseed:         resource("foraging",    "Hempseed",        2),
  linseed:          resource("foraging",    "Linseed",         3),
  cocoon:           resource("foraging",    "Cocoon",          4),
  venom_sac:        resource("foraging",    "Venom Sac",       5),

  rabbit_hide:      resource("hunting",     "Rabbit Hide",     1),
  deer_hide:        resource("hunting",     "Deer Hide",       2),
  boar_hide:        resource("hunting",     "Boar Hide",       3),
  wolf_hide:        resource("hunting",     "Wolf Hide",       4),
  bear_hide:        resource("hunting",     "Bear Hide",       5),

  bone:             resource("hunting",     "Bone",            1),
  rabbit_foot:      resource("hunting",     "Rabbit Foot",     1),
  antler:           resource("hunting",     "Antler",          2),
  tusk:             resource("hunting",     "Tusk",            3),
  wolf_fang:        resource("hunting",     "Wolf Fang",       4),
  bear_claw:        resource("hunting",     "Bear Claw",       5),

  iron_bar:         resource("smithing",    "Iron Bar",        1),
  gold_bar:         resource("smithing",    "Gold Bar",        2),
  diamond_bar:      resource("smithing",    "Diamond Bar",     3),
  mossium_bar:      resource("smithing",    "Mossium Bar",     4),
  magmite_bar:      resource("smithing",    "Magmite Bar",     5),

  pine_planks:      resource("woodworking", "Pine Planks",     1),
  oak_planks:       resource("woodworking", "Oak Planks",      2),
  maple_planks:     resource("woodworking", "Maple Planks",    3),
  mahogany_planks:  resource("woodworking", "Mahogany Planks", 4),
  redwood_planks:   resource("woodworking", "Redwood Planks",  5),
} satisfies Record<string, ResourceDef>;

export const GATHERING_GROUPS = {
  iron_vein:      { name: "Iron Vein",      mainResource: "iron",         levelRequirement: 1,  xpRequirement: 0, secondary: { quartz: 0.1, clay: 0.05 } },
  gold_vein:      { name: "Gold Vein",      mainResource: "gold",         levelRequirement: 10, xpRequirement: 0, secondary: { amethyst: 0.2, coal: 0.08 } },
  diamond_vein:   { name: "Diamond Vein",   mainResource: "diamond",      levelRequirement: 25, xpRequirement: 0, secondary: { emerald: 0.15, gold: 0.04 } },
  mossium_vein:   { name: "Mossium Vein",   mainResource: "mossium",      levelRequirement: 45, xpRequirement: 0, secondary: { ruby: 0.15, diamond: 0.03 } },
  magmite_vein:   { name: "Magmite Vein",   mainResource: "magmite",      levelRequirement: 70, xpRequirement: 0, secondary: { diamond_shard: 0.1, mossium: 0.01 } },

  pine_tree:      { name: "Pine Tree",      mainResource: "pine_log",     levelRequirement: 1,  xpRequirement: 0, secondary: { sticks: 0.25, pinecone: 0.08 } },
  oak_tree:       { name: "Oak Tree",       mainResource: "oak_log",      levelRequirement: 10, xpRequirement: 0, secondary: { pine_log: 0.2, acorn: 0.1 } },
  maple_tree:     { name: "Maple Tree",     mainResource: "maple_log",    levelRequirement: 25, xpRequirement: 0, secondary: { oak_log: 0.15, maple_sap: 0.08 } },
  mahogany_tree:  { name: "Mahogany Tree",  mainResource: "mahogany_log", levelRequirement: 45, xpRequirement: 0, secondary: { maple_log: 0.15, vines: 0.05 } },
  redwood_tree:   { name: "Redwood Tree",   mainResource: "redwood_log",  levelRequirement: 70, xpRequirement: 0, secondary: { mahogany_log: 0.1, ancient_seed: 0.01 } },

  jute_patch:     { name: "Jute Patch",     mainResource: "jute",         levelRequirement: 1,  xpRequirement: 0, secondary: { seeds: 0.2, moss: 0.08 } },
  hemp_patch:     { name: "Hemp Patch",     mainResource: "hemp",         levelRequirement: 10, xpRequirement: 0, secondary: { jute: 0.2, hempseed: 0.08 } },
  flax_field:     { name: "Flax Field",     mainResource: "flax",         levelRequirement: 25, xpRequirement: 0, secondary: { hemp: 0.15, linseed: 0.08 } },
  silkworm_grove: { name: "Silkworm Grove", mainResource: "silk",         levelRequirement: 45, xpRequirement: 0, secondary: { flax: 0.15, cocoon: 0.04 } },
  spider_nest:    { name: "Spider Nest",    mainResource: "spider_silk",  levelRequirement: 70, xpRequirement: 0, secondary: { silk: 0.1, venom_sac: 0.01 } },

  rabbit_burrow:  { name: "Rabbit Burrow",  mainResource: "rabbit_hide",  levelRequirement: 1,  xpRequirement: 0, secondary: { bone: 0.2, rabbit_foot: 0.03 } },
  deer_herd:      { name: "Deer Herd",      mainResource: "deer_hide",    levelRequirement: 10, xpRequirement: 0, secondary: { rabbit_hide: 0.2, antler: 0.08 } },
  boar_den:       { name: "Boar Den",       mainResource: "boar_hide",    levelRequirement: 25, xpRequirement: 0, secondary: { deer_hide: 0.15, tusk: 0.06 } },
  wolf_pack:      { name: "Wolf Pack",      mainResource: "wolf_hide",    levelRequirement: 45, xpRequirement: 0, secondary: { boar_hide: 0.15, wolf_fang: 0.05 } },
  bear_cave:      { name: "Bear Cave",      mainResource: "bear_hide",    levelRequirement: 70, xpRequirement: 0, secondary: { wolf_hide: 0.1, bear_claw: 0.01 } },
} satisfies Record<string, GatheringGroupDef>;


export type SlotDef = {
  category: CategoryId;
  equipmentType: EquipmentTypeId;
  name: string;
  sortOrder: number;
};

export const MAIN_HAND_TYPES = {
  mining:         "pickaxe",
  logging:        "axe",
  foraging:       "sickle",
  hunting:        "spear",
  smithing:       "hammer",
  woodworking:    "saw",
  tooling:        "hammer",
  tailoring:      "needle",
  leatherworking: "leatherKnife",
} satisfies Record<CategoryId, EquipmentTypeId>;

export const SECOND_HAND_TYPES = {
  mining:         "lantern",
  logging:        "logHook",
  foraging:       "shears",
  hunting:        "skinningKnife",
  smithing:       "tongs",
  woodworking:    "chisel",
  tooling:        "file",
  tailoring:      "thimble",
  leatherworking: "awl",
} satisfies Record<CategoryId, EquipmentTypeId>;

export const SLOT_LAYOUT = [
  { key: "main_hand", name: "Main Hand",   type: "main_hand" },
  { key: "off_hand",  name: "Second Hand", type: "off_hand" },
  { key: "head",      name: "Head",        type: "head" },
  { key: "torso",     name: "Torso",       type: "torso" },
  { key: "legs",      name: "Legs",        type: "legs" },
  { key: "hands",     name: "Hands",       type: "hands" },
  { key: "feet",      name: "Feet",        type: "feet" },
  { key: "jewelry_1", name: "Jewelry 1",   type: "jewelry" },
] as const;

export type SlotId = `${CategoryId}_${(typeof SLOT_LAYOUT)[number]["key"]}`;

export const SLOTS = Object.fromEntries(
  (Object.keys(CATEGORIES) as CategoryId[]).flatMap((category) =>
    SLOT_LAYOUT.map((slot, i): [SlotId, SlotDef] => [`${category}_${slot.key}`, {
      category,
      name: slot.name,
      equipmentType: slot.type === "main_hand" ? MAIN_HAND_TYPES[category]
        : slot.type === "off_hand" ? SECOND_HAND_TYPES[category]
        : slot.type,
      sortOrder: i,
    }]),
  ),
) as Record<SlotId, SlotDef>;

export type EquipmentDef = {
  name: string;
  categories: CategoryId[];
  type: EquipmentTypeId;
  tier: number;
  levelRequirement: number;
  vendorPrice: number;
  stats: Partial<Record<RarityId, EquipmentStatsDef>>;
};

export const equipmentFitsCategory = (categoryIds: readonly string[], categoryId: string): boolean =>
  categoryIds.length === 0 || categoryIds.includes(categoryId);

const tool = (
  name: string, categories: CategoryId[], type: EquipmentTypeId, tier: number, levelRequirement: number, statScale = 1,
): EquipmentDef => ({
  name, categories, type, tier, levelRequirement, vendorPrice: BALANCE.toolVendorPrice(tier), stats: gearStats(tier, statScale),
});

const CLOTHING_CATEGORIES: CategoryId[] = ["tailoring", "foraging", "hunting"];
const LEATHER_CATEGORIES: CategoryId[] = ["mining", "logging", "smithing", "woodworking", "tooling", "leatherworking"];
const ANY_CATEGORY: CategoryId[] = [];
const ACCESSORY_STAT_SCALE = 0.5;
const MAIN_HAND_STAT_SCALE = 1;
const SECOND_HAND_STAT_SCALE = 0.5;
const JEWELRY_STAT_SCALE = 0.5;
const FULL_SET_STAT_UNITS =
  MAIN_HAND_STAT_SCALE + SECOND_HAND_STAT_SCALE + ACCESSORY_STAT_SCALE + 1 + 1 + ACCESSORY_STAT_SCALE + ACCESSORY_STAT_SCALE + JEWELRY_STAT_SCALE;

type ToolMaterial = "bar" | "planks" | "leather" | "gem" | "trophy" | "coal";

type ToolTierDef = {
  metal: string;
  name: string;
  tier: number;
  levelRequirement: number;
  materials: Record<ToolMaterial, ResourceId>;
};

type ToolKindDef = {
  name: string;
  type: EquipmentTypeId;
  categories: CategoryId[];
  statScale: number;
  recipe: Partial<Record<ToolMaterial, number>>;
};

const TOOL_TIERS = [
  { metal: "iron",    name: "Iron",    tier: 1, levelRequirement: 1,  materials: { bar: "iron_bar",    planks: "pine_planks",     leather: "rough_leather",    gem: "quartz",        trophy: "bone",      coal: "coal" } },
  { metal: "gold",    name: "Gold",    tier: 2, levelRequirement: 10, materials: { bar: "gold_bar",    planks: "oak_planks",      leather: "soft_leather",     gem: "amethyst",      trophy: "antler",    coal: "coal" } },
  { metal: "diamond", name: "Diamond", tier: 3, levelRequirement: 25, materials: { bar: "diamond_bar", planks: "maple_planks",    leather: "sturdy_leather",   gem: "emerald",       trophy: "tusk",      coal: "coal" } },
  { metal: "mossium", name: "Mossium", tier: 4, levelRequirement: 45, materials: { bar: "mossium_bar", planks: "mahogany_planks", leather: "hardened_leather", gem: "ruby",          trophy: "wolf_fang", coal: "coal" } },
  { metal: "magmite", name: "Magmite", tier: 5, levelRequirement: 75, materials: { bar: "magmite_bar", planks: "redwood_planks",  leather: "primal_leather",   gem: "diamond_shard", trophy: "bear_claw", coal: "coal" } },
] as const satisfies readonly ToolTierDef[];

const TOOL_KINDS = {
  pickaxe:        { name: "Pickaxe",        type: "pickaxe",       categories: ["mining"],              statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 2, planks: 2 } },
  axe:            { name: "Axe",            type: "axe",           categories: ["logging"],             statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 2, planks: 2 } },
  sickle:         { name: "Sickle",         type: "sickle",        categories: ["foraging"],            statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 2, planks: 1 } },
  spear:          { name: "Spear",          type: "spear",         categories: ["hunting"],             statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 1, planks: 3 } },
  hammer:         { name: "Hammer",         type: "hammer",        categories: ["smithing", "tooling"], statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 3, planks: 1 } },
  saw:            { name: "Saw",            type: "saw",           categories: ["woodworking"],         statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 2, planks: 1 } },
  needle:         { name: "Needle",         type: "needle",        categories: ["tailoring"],           statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 1 } },
  leather_knife:  { name: "Leather Knife",  type: "leatherKnife",  categories: ["leatherworking"],      statScale: MAIN_HAND_STAT_SCALE,   recipe: { bar: 1, planks: 1, leather: 1 } },

  lantern:        { name: "Lantern",        type: "lantern",       categories: ["mining"],              statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 1, gem: 1, coal: 1 } },
  log_hook:       { name: "Log Hook",       type: "logHook",       categories: ["logging"],             statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 2, planks: 1 } },
  shears:         { name: "Shears",         type: "shears",        categories: ["foraging"],            statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 2 } },
  skinning_knife: { name: "Skinning Knife", type: "skinningKnife", categories: ["hunting"],             statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 1, trophy: 1 } },
  tongs:          { name: "Tongs",          type: "tongs",         categories: ["smithing"],            statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 2 } },
  chisel:         { name: "Chisel",         type: "chisel",        categories: ["woodworking"],         statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 1, planks: 1 } },
  file:           { name: "File",           type: "file",          categories: ["tooling"],             statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 2, planks: 1 } },
  thimble:        { name: "Thimble",        type: "thimble",       categories: ["tailoring"],           statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 1 } },
  awl:            { name: "Awl",            type: "awl",           categories: ["leatherworking"],      statScale: SECOND_HAND_STAT_SCALE, recipe: { bar: 1, planks: 1 } },
} satisfies Record<string, ToolKindDef>;

type ToolTier = (typeof TOOL_TIERS)[number];
type ToolKindId = keyof typeof TOOL_KINDS;
type ToolId = `${ToolTier["metal"]}_${ToolKindId}`;

const toolEntries = <T>(build: (id: ToolId, kind: ToolKindDef, tier: ToolTier) => T): Record<ToolId, T> =>
  Object.fromEntries(
    TOOL_TIERS.flatMap((tier) =>
      (Object.keys(TOOL_KINDS) as ToolKindId[]).map((kindId) => {
        const id: ToolId = `${tier.metal}_${kindId}`;
        return [id, build(id, TOOL_KINDS[kindId], tier)];
      }),
    ),
  ) as Record<ToolId, T>;

const TOOLS = toolEntries((_id, kind, tier) =>
  tool(`${tier.name} ${kind.name}`, kind.categories, kind.type, tier.tier, tier.levelRequirement, kind.statScale),
);

export const EQUIPMENT = {
  ...TOOLS,

  jute_shirt:         tool("Jute Shirt",         CLOTHING_CATEGORIES, "torso",   1, 1),
  jute_pants:         tool("Jute Pants",         CLOTHING_CATEGORIES, "legs",    1, 1),
  jute_gloves:        tool("Jute Gloves",        CLOTHING_CATEGORIES, "hands",   1, 1,  ACCESSORY_STAT_SCALE),
  jute_hat:           tool("Jute Hat",           CLOTHING_CATEGORIES, "head",    1, 1,  ACCESSORY_STAT_SCALE),

  hemp_shirt:         tool("Hemp Shirt",         CLOTHING_CATEGORIES, "torso",   2, 10),
  hemp_pants:         tool("Hemp Pants",         CLOTHING_CATEGORIES, "legs",    2, 10),
  hemp_gloves:        tool("Hemp Gloves",        CLOTHING_CATEGORIES, "hands",   2, 10, ACCESSORY_STAT_SCALE),
  hemp_hat:           tool("Hemp Hat",           CLOTHING_CATEGORIES, "head",    2, 10, ACCESSORY_STAT_SCALE),

  flax_shirt:         tool("Flax Shirt",         CLOTHING_CATEGORIES, "torso",   3, 25),
  flax_pants:         tool("Flax Pants",         CLOTHING_CATEGORIES, "legs",    3, 25),
  flax_gloves:        tool("Flax Gloves",        CLOTHING_CATEGORIES, "hands",   3, 25, ACCESSORY_STAT_SCALE),
  flax_hat:           tool("Flax Hat",           CLOTHING_CATEGORIES, "head",    3, 25, ACCESSORY_STAT_SCALE),

  silk_shirt:         tool("Silk Shirt",         CLOTHING_CATEGORIES, "torso",   4, 45),
  silk_pants:         tool("Silk Pants",         CLOTHING_CATEGORIES, "legs",    4, 45),
  silk_gloves:        tool("Silk Gloves",        CLOTHING_CATEGORIES, "hands",   4, 45, ACCESSORY_STAT_SCALE),
  silk_hat:           tool("Silk Hat",           CLOTHING_CATEGORIES, "head",    4, 45, ACCESSORY_STAT_SCALE),

  spider_silk_shirt:  tool("Spider Silk Shirt",  CLOTHING_CATEGORIES, "torso",   5, 75),
  spider_silk_pants:  tool("Spider Silk Pants",  CLOTHING_CATEGORIES, "legs",    5, 75),
  spider_silk_gloves: tool("Spider Silk Gloves", CLOTHING_CATEGORIES, "hands",   5, 75, ACCESSORY_STAT_SCALE),
  spider_silk_hat:    tool("Spider Silk Hat",    CLOTHING_CATEGORIES, "head",    5, 75, ACCESSORY_STAT_SCALE),

  rough_leather_tunic:  tool("Rough Leather Tunic",  LEATHER_CATEGORIES, "torso", 1, 1),
  rough_leather_pants:  tool("Rough Leather Pants",  LEATHER_CATEGORIES, "legs",  1, 1),
  rough_leather_gloves: tool("Rough Leather Gloves", LEATHER_CATEGORIES, "hands", 1, 1, ACCESSORY_STAT_SCALE),
  rough_leather_hood:   tool("Rough Leather Hood",   LEATHER_CATEGORIES, "head",  1, 1, ACCESSORY_STAT_SCALE),
  rough_leather_boots:  tool("Rough Leather Boots",  ANY_CATEGORY,       "feet",  1, 1, ACCESSORY_STAT_SCALE),

  soft_leather_tunic:  tool("Soft Leather Tunic",  LEATHER_CATEGORIES, "torso", 2, 10),
  soft_leather_pants:  tool("Soft Leather Pants",  LEATHER_CATEGORIES, "legs",  2, 10),
  soft_leather_gloves: tool("Soft Leather Gloves", LEATHER_CATEGORIES, "hands", 2, 10, ACCESSORY_STAT_SCALE),
  soft_leather_hood:   tool("Soft Leather Hood",   LEATHER_CATEGORIES, "head",  2, 10, ACCESSORY_STAT_SCALE),
  soft_leather_boots:  tool("Soft Leather Boots",  ANY_CATEGORY,       "feet",  2, 10, ACCESSORY_STAT_SCALE),

  sturdy_leather_tunic:  tool("Sturdy Leather Tunic",  LEATHER_CATEGORIES, "torso", 3, 25),
  sturdy_leather_pants:  tool("Sturdy Leather Pants",  LEATHER_CATEGORIES, "legs",  3, 25),
  sturdy_leather_gloves: tool("Sturdy Leather Gloves", LEATHER_CATEGORIES, "hands", 3, 25, ACCESSORY_STAT_SCALE),
  sturdy_leather_hood:   tool("Sturdy Leather Hood",   LEATHER_CATEGORIES, "head",  3, 25, ACCESSORY_STAT_SCALE),
  sturdy_leather_boots:  tool("Sturdy Leather Boots",  ANY_CATEGORY,       "feet",  3, 25, ACCESSORY_STAT_SCALE),

  hardened_leather_tunic:  tool("Hardened Leather Tunic",  LEATHER_CATEGORIES, "torso", 4, 45),
  hardened_leather_pants:  tool("Hardened Leather Pants",  LEATHER_CATEGORIES, "legs",  4, 45),
  hardened_leather_gloves: tool("Hardened Leather Gloves", LEATHER_CATEGORIES, "hands", 4, 45, ACCESSORY_STAT_SCALE),
  hardened_leather_hood:   tool("Hardened Leather Hood",   LEATHER_CATEGORIES, "head",  4, 45, ACCESSORY_STAT_SCALE),
  hardened_leather_boots:  tool("Hardened Leather Boots",  ANY_CATEGORY,       "feet",  4, 45, ACCESSORY_STAT_SCALE),

  primal_leather_tunic:  tool("Primal Leather Tunic",  LEATHER_CATEGORIES, "torso", 5, 75),
  primal_leather_pants:  tool("Primal Leather Pants",  LEATHER_CATEGORIES, "legs",  5, 75),
  primal_leather_gloves: tool("Primal Leather Gloves", LEATHER_CATEGORIES, "hands", 5, 75, ACCESSORY_STAT_SCALE),
  primal_leather_hood:   tool("Primal Leather Hood",   LEATHER_CATEGORIES, "head",  5, 75, ACCESSORY_STAT_SCALE),
  primal_leather_boots:  tool("Primal Leather Boots",  ANY_CATEGORY,       "feet",  5, 75, ACCESSORY_STAT_SCALE),
} satisfies Record<string, EquipmentDef>;

export type EquipmentId = keyof typeof EQUIPMENT;



export type RecipeOutput = { resource: ResourceId } | { equipment: EquipmentId };

export type RecipeDef = {
  name: string;
  category: CategoryId;
  output: RecipeOutput;
  outputQuantity: number;
  levelRequirement: number;
  progressRequirement: number;
  qualityRequirement: number;
  inputs: Partial<Record<ResourceId, number>>;
};

const recipe = (
  name: string, category: CategoryId, output: RecipeOutput, outputQuantity: number,
  levelRequirement: number, tier: number, inputs: Partial<Record<ResourceId, number>>,
): RecipeDef => {
  const { progressRequirement, qualityRequirement } = tierRequirements(tier);
  return { name, category, output, outputQuantity, levelRequirement, progressRequirement, qualityRequirement, inputs };
};

const TOOL_RECIPES = toolEntries((id, kind, tier) =>
  recipe(`${tier.name} ${kind.name}`, "tooling", { equipment: id }, 1, tier.levelRequirement, tier.tier,
    Object.fromEntries(Object.entries(kind.recipe).map(([material, amount]) => [tier.materials[material as ToolMaterial], amount]))),
);

export const RECIPES = {
  iron_bar:         recipe("Iron Bar",         "smithing", { resource: "iron_bar" },   1, 1,  1, { iron: 2, coal: 1 }),
  gold_bar:         recipe("Gold Bar",         "smithing", { resource: "gold_bar" },   1, 10, 2, { gold: 2, coal: 1 }),
  diamond_bar:      recipe("Diamond Bar",      "smithing", { resource: "diamond_bar" },     1, 25, 3, { diamond: 2, coal: 1 }),
  mossium_bar:      recipe("Mossium Bar",      "smithing", { resource: "mossium_bar" },   1, 45, 4, { mossium: 2, coal: 1 }),
  magmite_bar:      recipe("Magmite Bar",      "smithing", { resource: "magmite_bar" }, 1, 75, 5, { magmite: 2, coal: 1 }),

  jute_cloth:         recipe("Jute Cloth",        "tailoring", { resource: "jute_cloth" },        1, 1,  1, { jute: 2}),
  hemp_cloth:         recipe("Hemp Cloth",        "tailoring", { resource: "hemp_cloth"},         1, 10, 2, { hemp: 2}),
  flax_cloth:         recipe("Flax Cloth",        "tailoring", { resource: "flax_cloth" },        1, 25, 3, { flax: 2}),
  silk_cloth:         recipe("Silk Cloth",        "tailoring", { resource: "silk_cloth" },        1, 45, 4, { silk: 2}),
  spider_silk_cloth:  recipe("Spider Silk Cloth", "tailoring", { resource: "spider_silk_cloth" }, 1, 75, 5, { spider_silk: 2}),

  jute_shirt:         recipe("Jute Shirt",         "tailoring", { equipment: "jute_shirt" },         1, 1,  1, { jute_cloth: 2 }),
  jute_pants:         recipe("Jute Pants",         "tailoring", { equipment: "jute_pants" },         1, 1,  1, { jute_cloth: 2 }),
  jute_gloves:        recipe("Jute Gloves",        "tailoring", { equipment: "jute_gloves" },        1, 1,  1, { jute_cloth: 1 }),
  jute_hat:           recipe("Jute Hat",           "tailoring", { equipment: "jute_hat" },           1, 1,  1, { jute_cloth: 1 }),

  hemp_shirt:         recipe("Hemp Shirt",         "tailoring", { equipment: "hemp_shirt" },         1, 10, 2, { hemp_cloth: 2 }),
  hemp_pants:         recipe("Hemp Pants",         "tailoring", { equipment: "hemp_pants" },         1, 10, 2, { hemp_cloth: 2 }),
  hemp_gloves:        recipe("Hemp Gloves",        "tailoring", { equipment: "hemp_gloves" },        1, 10, 2, { hemp_cloth: 1 }),
  hemp_hat:           recipe("Hemp Hat",           "tailoring", { equipment: "hemp_hat" },           1, 10, 2, { hemp_cloth: 1 }),

  flax_shirt:         recipe("Flax Shirt",         "tailoring", { equipment: "flax_shirt" },         1, 25, 3, { flax_cloth: 2 }),
  flax_pants:         recipe("Flax Pants",         "tailoring", { equipment: "flax_pants" },         1, 25, 3, { flax_cloth: 2 }),
  flax_gloves:        recipe("Flax Gloves",        "tailoring", { equipment: "flax_gloves" },        1, 25, 3, { flax_cloth: 1 }),
  flax_hat:           recipe("Flax Hat",           "tailoring", { equipment: "flax_hat" },           1, 25, 3, { flax_cloth: 1 }),

  silk_shirt:         recipe("Silk Shirt",         "tailoring", { equipment: "silk_shirt" },         1, 45, 4, { silk_cloth: 2 }),
  silk_pants:         recipe("Silk Pants",         "tailoring", { equipment: "silk_pants" },         1, 45, 4, { silk_cloth: 2 }),
  silk_gloves:        recipe("Silk Gloves",        "tailoring", { equipment: "silk_gloves" },        1, 45, 4, { silk_cloth: 1 }),
  silk_hat:           recipe("Silk Hat",           "tailoring", { equipment: "silk_hat" },           1, 45, 4, { silk_cloth: 1 }),

  spider_silk_shirt:  recipe("Spider Silk Shirt",  "tailoring", { equipment: "spider_silk_shirt" },  1, 75, 5, { spider_silk_cloth: 2 }),
  spider_silk_pants:  recipe("Spider Silk Pants",  "tailoring", { equipment: "spider_silk_pants" },  1, 75, 5, { spider_silk_cloth: 2 }),
  spider_silk_gloves: recipe("Spider Silk Gloves", "tailoring", { equipment: "spider_silk_gloves" }, 1, 75, 5, { spider_silk_cloth: 1 }),
  spider_silk_hat:    recipe("Spider Silk Hat",    "tailoring", { equipment: "spider_silk_hat" },    1, 75, 5, { spider_silk_cloth: 1 }),

  rough_leather:     recipe("Rough Leather",     "leatherworking", { resource: "rough_leather" }, 1, 1,  1, { rabbit_hide: 2 }),
  soft_leather:      recipe("Soft Leather",      "leatherworking", { resource: "soft_leather" }, 1, 10, 2, { deer_hide: 2 }),
  sturdy_leather:    recipe("Sturdy Leather",    "leatherworking", { resource: "sturdy_leather" }, 1, 25, 3, { boar_hide: 2 }),
  hardened_leather:  recipe("Hardened Leather",  "leatherworking", { resource: "hardened_leather" }, 1, 45, 4, { wolf_hide: 2 }),
  primal_leather:    recipe("Primal Leather",    "leatherworking", { resource: "primal_leather" }, 1, 75, 5, { bear_hide: 2 }),

  rough_leather_tunic:  recipe("Rough Leather Tunic",  "leatherworking", { equipment: "rough_leather_tunic" },  1, 1,  1, { rough_leather: 2 }),
  rough_leather_pants:  recipe("Rough Leather Pants",  "leatherworking", { equipment: "rough_leather_pants" },  1, 1,  1, { rough_leather: 2 }),
  rough_leather_gloves: recipe("Rough Leather Gloves", "leatherworking", { equipment: "rough_leather_gloves" }, 1, 1,  1, { rough_leather: 1 }),
  rough_leather_hood:   recipe("Rough Leather Hood",   "leatherworking", { equipment: "rough_leather_hood" },    1, 1,  1, { rough_leather: 1 }),
  rough_leather_boots:  recipe("Rough Leather Boots",  "leatherworking", { equipment: "rough_leather_boots" },  1, 1,  1, { rough_leather: 1, pine_planks: 1 }),

  soft_leather_tunic:  recipe("Soft Leather Tunic",  "leatherworking", { equipment: "soft_leather_tunic" },  1, 10, 2, { soft_leather: 2 }),
  soft_leather_pants:  recipe("Soft Leather Pants",  "leatherworking", { equipment: "soft_leather_pants" },  1, 10, 2, { soft_leather: 2 }),
  soft_leather_gloves: recipe("Soft Leather Gloves", "leatherworking", { equipment: "soft_leather_gloves" }, 1, 10, 2, { soft_leather: 1 }),
  soft_leather_hood:   recipe("Soft Leather Hood",   "leatherworking", { equipment: "soft_leather_hood" },    1, 10, 2, { soft_leather: 1 }),
  soft_leather_boots:  recipe("Soft Leather Boots",  "leatherworking", { equipment: "soft_leather_boots" },  1, 10, 2, { soft_leather: 1, oak_planks: 1 }),

  sturdy_leather_tunic:  recipe("Sturdy Leather Tunic",  "leatherworking", { equipment: "sturdy_leather_tunic" },  1, 25, 3, { sturdy_leather: 2 }),
  sturdy_leather_pants:  recipe("Sturdy Leather Pants",  "leatherworking", { equipment: "sturdy_leather_pants" },  1, 25, 3, { sturdy_leather: 2 }),
  sturdy_leather_gloves: recipe("Sturdy Leather Gloves", "leatherworking", { equipment: "sturdy_leather_gloves" }, 1, 25, 3, { sturdy_leather: 1 }),
  sturdy_leather_hood:   recipe("Sturdy Leather Hood",   "leatherworking", { equipment: "sturdy_leather_hood" },    1, 25, 3, { sturdy_leather: 1 }),
  sturdy_leather_boots:  recipe("Sturdy Leather Boots",  "leatherworking", { equipment: "sturdy_leather_boots" },  1, 25, 3, { sturdy_leather: 1, maple_planks: 1 }),

  hardened_leather_tunic:  recipe("Hardened Leather Tunic",  "leatherworking", { equipment: "hardened_leather_tunic" },  1, 45, 4, { hardened_leather: 2 }),
  hardened_leather_pants:  recipe("Hardened Leather Pants",  "leatherworking", { equipment: "hardened_leather_pants" },  1, 45, 4, { hardened_leather: 2 }),
  hardened_leather_gloves: recipe("Hardened Leather Gloves", "leatherworking", { equipment: "hardened_leather_gloves" }, 1, 45, 4, { hardened_leather: 1 }),
  hardened_leather_hood:   recipe("Hardened Leather Hood",   "leatherworking", { equipment: "hardened_leather_hood" },    1, 45, 4, { hardened_leather: 1 }),
  hardened_leather_boots:  recipe("Hardened Leather Boots",  "leatherworking", { equipment: "hardened_leather_boots" },  1, 45, 4, { hardened_leather: 1, mahogany_planks: 1 }),

  primal_leather_tunic:  recipe("Primal Leather Tunic",  "leatherworking", { equipment: "primal_leather_tunic" },  1, 75, 5, { primal_leather: 2 }),
  primal_leather_pants:  recipe("Primal Leather Pants",  "leatherworking", { equipment: "primal_leather_pants" },  1, 75, 5, { primal_leather: 2 }),
  primal_leather_gloves: recipe("Primal Leather Gloves", "leatherworking", { equipment: "primal_leather_gloves" }, 1, 75, 5, { primal_leather: 1 }),
  primal_leather_hood:   recipe("Primal Leather Hood",   "leatherworking", { equipment: "primal_leather_hood" },    1, 75, 5, { primal_leather: 1 }),
  primal_leather_boots:  recipe("Primal Leather Boots",  "leatherworking", { equipment: "primal_leather_boots" },  1, 75, 5, { primal_leather: 1, redwood_planks: 1 }),

  pine_coal:        recipe("Pine Coal",        "smithing", { resource: "coal" }, 1, 1,  1, { pine_log: 1 }),
  oak_coal:         recipe("Oak Coal",         "smithing", { resource: "coal" }, 2, 10, 2, { oak_log: 1 }),
  maple_coal:       recipe("Maple Coal",       "smithing", { resource: "coal" }, 3, 25, 3, { maple_log: 1 }),
  mahogany_coal:    recipe("Mahogany Coal",    "smithing", { resource: "coal" }, 4, 45, 4, { mahogany_log: 1 }),
  redwood_coal:     recipe("Redwood Coal",     "smithing", { resource: "coal" }, 5, 70, 5, { redwood_log: 1 }),

  pine_planks:      recipe("Pine Planks",      "woodworking", { resource: "pine_planks" },     1, 1,  1, { pine_log: 2 }),
  oak_planks:       recipe("Oak Planks",       "woodworking", { resource: "oak_planks" },      1, 10, 2, { oak_log: 2 }),
  maple_planks:     recipe("Maple Planks",     "woodworking", { resource: "maple_planks" },    1, 25, 3, { maple_log: 2 }),
  mahogany_planks:  recipe("Mahogany Planks",  "woodworking", { resource: "mahogany_planks" }, 1, 45, 4, { mahogany_log: 2 }),
  redwood_planks:   recipe("Redwood Planks",   "woodworking", { resource: "redwood_planks" },  1, 70, 5, { redwood_log: 2 }),

  ...TOOL_RECIPES,
} satisfies Record<string, RecipeDef>;

