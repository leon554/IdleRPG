import type { CategoryId } from "../categories.js";
import { RESOURCES } from "../resources.js";
import { TIERS, type MaterialAmounts, type MaterialId, type Tier } from "../tiers.js";
import { gear, type GearWeight } from "./gear.js";
import type { EquipmentTypeId } from "./slots.js";

export type ArmourPiece = {
    name: string;
    type: GearWeight & EquipmentTypeId;
    cost: MaterialAmounts;
    categories?: CategoryId[];
};

export type ArmourLine = {
    namedAfter: "fibre" | "leather";
    craftedIn: CategoryId;
    categories: CategoryId[];
    pieces: Record<string, ArmourPiece>;
};

const ANY_CATEGORY: CategoryId[] = [];

export const CLOTH_ARMOUR = {
    namedAfter: "fibre",
    craftedIn: "tailoring",
    categories: ["tailoring", "foraging", "hunting", "jewelcrafting"],
    pieces: {
        shirt: { name: "Shirt", type: "torso", cost: { cloth: 2 } },
        pants: { name: "Pants", type: "legs", cost: { cloth: 2 } },
        gloves: { name: "Gloves", type: "hands", cost: { cloth: 1 } },
        hat: { name: "Hat", type: "head", cost: { cloth: 1 } },
    },
} satisfies ArmourLine;

export const LEATHER_ARMOUR = {
    namedAfter: "leather",
    craftedIn: "leatherworking",
    categories: ["mining", "logging", "smithing", "woodworking", "tooling", "leatherworking"],
    pieces: {
        tunic: { name: "Tunic", type: "torso", cost: { leather: 2 } },
        pants: { name: "Pants", type: "legs", cost: { leather: 2 } },
        gloves: { name: "Gloves", type: "hands", cost: { leather: 1 } },
        hood: { name: "Hood", type: "head", cost: { leather: 1 } },
        boots: { name: "Boots", type: "feet", cost: { leather: 1, planks: 1 }, categories: ANY_CATEGORY },
    },
} satisfies ArmourLine;

type ArmourId<L extends ArmourLine> = `${MaterialId<L["namedAfter"]>}_${keyof L["pieces"] & string}`;

export const armourEntries = <L extends ArmourLine, T>(
    line: L,
    build: (id: ArmourId<L>, piece: ArmourPiece, tier: Tier, line: L) => T,
): Record<ArmourId<L>, T> =>
    Object.fromEntries(
        TIERS.flatMap((tier) =>
            (Object.entries(line.pieces) as [string, ArmourPiece][]).map(([pieceId, piece]) => {
                const id = `${tier.materials[line.namedAfter]}_${pieceId}` as ArmourId<L>;
                return [id, build(id, piece, tier, line)];
            }),
        ),
    ) as Record<ArmourId<L>, T>;

export const armourName = (line: ArmourLine, piece: ArmourPiece, tier: Tier) =>
    `${RESOURCES[tier.materials[line.namedAfter]].itemName} ${piece.name}`;

export const armourGear = (_id: string, piece: ArmourPiece, tier: Tier, line: ArmourLine) =>
    gear(armourName(line, piece, tier), piece.categories ?? line.categories, piece.type, tier.tier, tier.levelRequirement, piece.type);
