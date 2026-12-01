import type { Notification, NotificationPayloads, NotificationType } from "@idlerpg/shared";
import { db } from "../../db/index.js";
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
    const expiresAt = new Date(Date.now() + NOTIFICATION.PERSONAL_TTL_MS);
    await notificationRepo.insertNotification(recipientId, type, payload, expiresAt, conn);
}

export async function deleteExpiredNotifications(): Promise<number> {
    return notificationRepo.deleteExpiredNotifications();
}
