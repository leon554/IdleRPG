import type { ActiveTask, Role } from "./index.js";
import type { GoldLedgerType } from "./economy.js";
import type { EffectId } from "./gameData/effects.js";
import type { CategoryId } from "./gameData/categories.js";

export const BAN_DURATION_HOURS = [24, 72, 168, 720] as const;
export type BanDurationHours = (typeof BAN_DURATION_HOURS)[number];

export const ADMIN_USER_PAGE_SIZE = 25;
export const ADMIN_DETAIL_ROW_LIMIT = 50;

export type AdminUserSummary = {
    id: string;
    userName: string;
    email: string;
    role: Role;
    emailVerifiedAt: string | null;
    createdAt: string;
    lastLoggedIn: string;
    bannedAt: string | null;
    bannedUntil: string | null;
};

export type AdminUserPage = {
    users: AdminUserSummary[];
    page: number;
    pageSize: number;
    total: number;
};

export type AdminBan = {
    bannedAt: string;
    banReason: string | null;
    bannedUntil: string | null;
    active: boolean;
};

export type AdminLedgerEntry = {
    id: string;
    type: GoldLedgerType;
    amount: number;
    balanceAfter: number;
    refId: string | null;
    createdAt: string;
};

export type AdminItemRef = {
    kind: "resource" | "equipment";
    id: string;
    name: string;
    rarityId: string;
    rarityName: string;
};

export type AdminListing = {
    id: string;
    orderType: "buy" | "sell";
    item: AdminItemRef;
    originalQuantity: number;
    quantity: number;
    unitPrice: number;
    listedAt: string;
    expiresAt: string;
    targetUserName: string | null;
};

export type AdminTrade = {
    id: string;
    side: "buyer" | "seller";
    counterpartyName: string | null;
    item: AdminItemRef;
    quantity: number;
    unitPrice: number;
    tradedAt: string;
    wasPrivate: boolean;
};

export type AdminInventoryEntry = {
    item: AdminItemRef;
    quantity: number;
};

export type AdminActiveTask = {
    type: ActiveTask["taskType"];
    name: string;
    categoryName: string;
    completedCount: number;
    craftCount: number | null;
    startedAt: string;
    lastClaimedAt: string;
};

export type AdminUserDetail = {
    user: AdminUserSummary & { totalXp: number; profileString: string };
    ban: AdminBan | null;
    gold: number | null;
    maxSpace: number | null;
    activeTask: AdminActiveTask | null;
    ledger: AdminLedgerEntry[];
    listings: AdminListing[];
    trades: AdminTrade[];
    inventory: AdminInventoryEntry[];
};

export type AdminBanRequest = {
    userId: string;
    reason: string;
    durationHours: BanDurationHours | null;
};

export type AdminUnbanRequest = {
    userId: string;
};

export const GLOBAL_EFFECT_DURATION_HOURS = [1, 6, 12, 24, 72, 168] as const;
export type GlobalEffectDurationHours = (typeof GLOBAL_EFFECT_DURATION_HOURS)[number];

export const GLOBAL_EFFECT_MAX_PERCENT = 100;

export type AdminCreateGlobalEffectRequest = {
    effectId: EffectId;
    percent: number;
    categoryId: CategoryId | null;
    startsAt: string | null;
    durationHours: GlobalEffectDurationHours;
};

export type AdminDeleteGlobalEffectRequest = {
    id: string;
};
