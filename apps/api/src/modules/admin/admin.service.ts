import {
    ADMIN_DETAIL_ROW_LIMIT, ADMIN_USER_PAGE_SIZE, isBanned,
    type AdminActiveTask, type AdminItemRef, type AdminUserDetail, type AdminUserPage, type AdminUserSummary, type BanDurationHours,
} from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { withTransaction } from "../../db/transaction.js";
import { badRequest, notFound } from "../../http/errors.js";
import type { Connection } from "../../types/db.js";
import * as adminRepo from "./admin.repository.js";
import { HOUR_MS } from "../../constants.js";

export async function searchUsers(search: string | undefined, page = 1): Promise<AdminUserPage> {
    const { rows, total } = await adminRepo.searchUsers(search, ADMIN_USER_PAGE_SIZE, (page - 1) * ADMIN_USER_PAGE_SIZE);
    return { users: rows.map(toSummary), page, pageSize: ADMIN_USER_PAGE_SIZE, total };
}

export async function getUserDetail(userId: string): Promise<AdminUserDetail> {
    const user = await adminRepo.findUser(userId);
    if (!user) throw notFound("user_not_found");

    const [inv, activeTask, ledger, listings, tradeRows] = await Promise.all([
        adminRepo.findInventory(userId),
        adminRepo.findActiveTask(userId),
        adminRepo.findLedger(userId, ADMIN_DETAIL_ROW_LIMIT),
        adminRepo.findActiveListings(userId, ADMIN_DETAIL_ROW_LIMIT),
        adminRepo.findTrades(userId, ADMIN_DETAIL_ROW_LIMIT),
    ]);
    const items = inv ? await adminRepo.findInventoryItems(inv.id) : { resourceRows: [], equipmentRows: [] };

    return {
        user: { ...toSummary(user), totalXp: user.totalXp, profileString: user.profileString },
        ban: user.bannedAt
            ? { bannedAt: iso(user.bannedAt), banReason: user.banReason, bannedUntil: isoOrNull(user.bannedUntil), active: isBanned(user) }
            : null,
        gold: inv?.gold ?? null,
        maxSpace: inv?.maxSpace ?? null,
        activeTask: activeTask && toActiveTask(activeTask),
        ledger: ledger.map((l) => ({ ...l, createdAt: iso(l.createdAt) })),
        listings: listings.map((l) => ({
            id: l.id,
            orderType: l.orderType,
            item: itemRef(l),
            originalQuantity: l.originalQuantity,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            listedAt: iso(l.listedAt),
            expiresAt: iso(l.expiresAt),
            targetUserName: l.targetUserName,
        })),
        trades: tradeRows.map((t) => ({
            id: t.id,
            side: t.sellerId === userId ? "seller" : "buyer",
            counterpartyName: t.counterpartyName,
            item: itemRef(t),
            quantity: t.quantity,
            unitPrice: t.unitPrice,
            tradedAt: iso(t.tradedAt),
            wasPrivate: t.wasPrivate,
        })),
        inventory: [
            ...items.resourceRows.map((r) => ({ item: { kind: "resource" as const, id: r.id, name: r.name, rarityId: r.rarityId, rarityName: r.rarityName }, quantity: r.quantity })),
            ...items.equipmentRows.map((r) => ({ item: { kind: "equipment" as const, id: r.id, name: r.name, rarityId: r.rarityId, rarityName: r.rarityName }, quantity: r.quantity })),
        ],
    };
}

export async function banUser(adminId: string, userId: string, reason: string, durationHours: BanDurationHours | null, conn: Connection = db) {
    if (adminId === userId) throw badRequest("cannot_ban_admin");
    await withTransaction(async (tx) => {
        const target = await adminRepo.lockUser(userId, tx);
        if (!target) throw notFound("user_not_found");
        if (target.role === "admin") throw badRequest("cannot_ban_admin");
        const now = new Date();
        const until = durationHours === null ? null : new Date(now.getTime() + durationHours * HOUR_MS);
        await adminRepo.setBan(userId, reason, now, until, tx);
    }, { conn });
    return getUserDetail(userId);
}

export async function unbanUser(userId: string, conn: Connection = db) {
    await withTransaction(async (tx) => {
        const target = await adminRepo.lockUser(userId, tx);
        if (!target) throw notFound("user_not_found");
        if (!target.bannedAt) throw badRequest("user_not_banned");
        await adminRepo.clearBan(userId, tx);
    }, { conn });
    return getUserDetail(userId);
}

const iso = (d: Date) => d.toISOString();
const isoOrNull = (d: Date | null) => (d ? d.toISOString() : null);

type SummaryRow = Awaited<ReturnType<typeof adminRepo.searchUsers>>["rows"][number];

const toSummary = (row: SummaryRow): AdminUserSummary => ({
    id: row.id,
    userName: row.userName,
    email: row.email,
    role: row.role,
    emailVerifiedAt: isoOrNull(row.emailVerifiedAt),
    createdAt: iso(row.createdAt),
    lastLoggedIn: iso(row.lastLoggedIn),
    bannedAt: isoOrNull(row.bannedAt),
    bannedUntil: isoOrNull(row.bannedUntil),
});

type ActiveTaskRow = NonNullable<Awaited<ReturnType<typeof adminRepo.findActiveTask>>>;

const toActiveTask = (row: ActiveTaskRow): AdminActiveTask => ({
    type: row.recipeId === null ? "gathering" : "crafting",
    name: row.name,
    categoryName: row.categoryName,
    completedCount: row.completedCount,
    craftCount: row.craftCount,
    startedAt: iso(row.startTime),
    lastClaimedAt: iso(row.lastClaimedAt),
});

const itemRef = (row: { resourceId: string | null; equipmentId: string | null; itemName: string; rarityId: string; rarityName: string }): AdminItemRef => ({
    kind: row.resourceId ? "resource" : "equipment",
    id: (row.resourceId ?? row.equipmentId)!,
    name: row.itemName,
    rarityId: row.rarityId,
    rarityName: row.rarityName,
});


