import type { GoldLedgerType } from "@idlerpg/shared";

export type OwnedResource = {
    resourceId: string;
    rarityId: string;
    quantity: number;
};

export type GoldEntry = {
    type: GoldLedgerType;
    refId?: string | null;
};
