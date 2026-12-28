import { and, asc, eq, gt, inArray, isNotNull, isNull, lte, notExists, sql } from "drizzle-orm";
import type { NotificationPayloads, NotificationType } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { notification, notificationDismissal, pushToken } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";

const notificationColumns = {
    id: notification.id,
    type: notification.type,
    payload: notification.payload,
    createdAt: notification.createdAt,
};

const isActive = gt(notification.expiresAt, sql`now()`);
const isVisibleGlobal = and(isNull(notification.recipientId), lte(notification.createdAt, sql`now()`), isActive);

export async function insertNotifications<T extends NotificationType>(
    type: T,
    recipients: { recipientId: string | null; payload: NotificationPayloads[T] }[],
    expiresAt: Date,
    conn: Connection = db,
) {
    if (recipients.length === 0) return
    await conn
        .insert(notification)
        .values(recipients.map(({ recipientId, payload }) => ({ recipientId, type, payload, expiresAt })));
}

export async function insertGlobalNotification<T extends NotificationType>(
    type: T,
    payload: NotificationPayloads[T],
    visibleFrom: Date,
    expiresAt: Date,
    conn: Connection = db,
) {
    await conn.insert(notification).values({ recipientId: null, type, payload, createdAt: visibleFrom, expiresAt });
}

export async function deleteGlobalEffectNotification(effectId: string, conn: Connection = db) {
    await conn
        .delete(notification)
        .where(and(
            isNull(notification.recipientId),
            eq(notification.type, "global_effect_started"),
            eq(sql`${notification.payload}->>'id'`, effectId),
        ));
}

export async function findPersonalNotifications(userId: string, conn: Connection = db) {
    return conn
        .select(notificationColumns)
        .from(notification)
        .where(and(eq(notification.recipientId, userId), isActive))
        .orderBy(asc(notification.createdAt));
}

export async function findUndismissedGlobalNotifications(userId: string, conn: Connection = db) {
    const dismissedByUser = conn
        .select({ notificationId: notificationDismissal.notificationId })
        .from(notificationDismissal)
        .where(and(eq(notificationDismissal.userId, userId), eq(notificationDismissal.notificationId, notification.id)));

    return conn
        .select(notificationColumns)
        .from(notification)
        .where(and(isVisibleGlobal, notExists(dismissedByUser)))
        .orderBy(asc(notification.createdAt));
}

export async function deletePersonalNotification(notificationId: string, userId: string, conn: Connection = db) {
    const rows = await conn
        .delete(notification)
        .where(and(eq(notification.id, notificationId), eq(notification.recipientId, userId)))
        .returning({ id: notification.id });
    return rows.length > 0;
}

export async function insertGlobalDismissal(notificationId: string, userId: string, conn: Connection = db) {
    await conn
        .insert(notificationDismissal)
        .select(
            conn
                .select({ userId: sql<string>`${userId}::uuid`.as("userId"), notificationId: notification.id, dismissedAt: sql<Date>`now()`.as("dismissedAt") })
                .from(notification)
                .where(and(eq(notification.id, notificationId), isVisibleGlobal)),
        )
        .onConflictDoNothing();
}

export async function deleteExpiredNotifications(conn: Connection = db) {
    const rows = await conn
        .delete(notification)
        .where(lte(notification.expiresAt, sql`now()`))
        .returning({ id: notification.id });
    return rows.length;
}

export async function findUnpushedNotifications(since: Date, limit: number, conn: Connection = db) {
    return conn
        .select({
            id: notification.id,
            recipientId: notification.recipientId,
            type: notification.type,
            payload: notification.payload,
        })
        .from(notification)
        .where(and(
            isNotNull(notification.recipientId),
            isNull(notification.pushedAt),
            gt(notification.createdAt, since),
            isActive,
        ))
        .orderBy(asc(notification.createdAt))
        .limit(limit);
}

export async function markNotificationsPushed(ids: string[], conn: Connection = db) {
    if (ids.length === 0) return;
    await conn.update(notification).set({ pushedAt: sql`now()` }).where(inArray(notification.id, ids));
}

export async function upsertPushToken(userId: string, token: string, conn: Connection = db) {
    await conn
        .insert(pushToken)
        .values({ token, userId })
        .onConflictDoUpdate({ target: pushToken.token, set: { userId, updatedAt: sql`now()` } });
}

export async function deletePushToken(userId: string, token: string, conn: Connection = db) {
    await conn.delete(pushToken).where(and(eq(pushToken.token, token), eq(pushToken.userId, userId)));
}

export async function findPushTokensForUsers(userIds: string[], conn: Connection = db) {
    if (userIds.length === 0) return [];
    return conn
        .select({ token: pushToken.token, userId: pushToken.userId })
        .from(pushToken)
        .where(inArray(pushToken.userId, userIds));
}

export async function deletePushTokens(tokens: string[], conn: Connection = db) {
    if (tokens.length === 0) return;
    await conn.delete(pushToken).where(inArray(pushToken.token, tokens));
}
