import type { GlobalEffect, Notification, NotificationPayloads, NotificationType } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { badRequest } from "../../http/errors.js";
import type { Connection } from "../../types/db.js";
import { NOTIFICATION } from "../../constants.js";
import * as notificationRepo from "./notification.repository.js";

export async function getPendingNotifications(userId: string): Promise<Notification[]> {
    const [personal, global] = await Promise.all([
        notificationRepo.findPersonalNotifications(userId),
        notificationRepo.findUndismissedGlobalNotifications(userId),
    ]);

    return [...personal, ...global]
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()) as Notification[];
}

export async function dismissNotification(userId: string, notificationId: string): Promise<void> {
    const deletedPersonal = await notificationRepo.deletePersonalNotification(notificationId, userId);
    if (!deletedPersonal) await notificationRepo.insertGlobalDismissal(notificationId, userId);
}

export async function notify<T extends NotificationType>(
    recipientId: string,
    type: T,
    payload: NotificationPayloads[T],
    conn: Connection = db,
): Promise<void> {
    await notifyMany(type, [{ userId: recipientId, payload }], conn);
}

export async function notifyMany<T extends NotificationType>(
    type: T,
    recipients: { userId: string; payload: NotificationPayloads[T] }[],
    conn: Connection = db,
): Promise<void> {
    const seen = new Set<string>();
    for (const { userId } of recipients) {
        if (seen.has(userId)) throw badRequest("duplicate_user", { userId });
        seen.add(userId);
    }

    const expiresAt = new Date(Date.now() + NOTIFICATION.PERSONAL_TTL_MS);
    await notificationRepo.insertNotifications(
        type,
        recipients.map(({ userId, payload }) => ({ recipientId: userId, payload })),
        expiresAt,
        conn,
    );
}

export async function announceGlobalEffect(effect: GlobalEffect, conn: Connection = db): Promise<void> {
    await notificationRepo.insertGlobalNotification(
        "global_effect_started",
        effect,
        new Date(effect.startsAt),
        new Date(effect.expiresAt),
        conn,
    );
}

export async function withdrawGlobalEffect(effectId: string, conn: Connection = db): Promise<void> {
    await notificationRepo.deleteGlobalEffectNotification(effectId, conn);
}

export async function registerPushToken(userId: string, token: string): Promise<void> {
    await notificationRepo.upsertPushToken(userId, token);
}

export async function unregisterPushToken(userId: string, token: string): Promise<void> {
    await notificationRepo.deletePushToken(userId, token);
}

export async function deleteExpiredNotifications(): Promise<number> {
    return notificationRepo.deleteExpiredNotifications();
}
