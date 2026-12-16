import type { GoldLedgerType } from "../../db/schema.js";

export type OwnedResource = {
    resourceId: string;
    rarityId: string;
    quantity: number;
};

export type GoldEntry = {
    type: GoldLedgerType;
    refId?: string | null;
};
