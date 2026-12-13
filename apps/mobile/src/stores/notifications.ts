import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { ClaimResult, Notification, NotificationType } from "@idlerpg/shared";

export const AWAY_CLAIM_CYCLE_THRESHOLD = 5;

export type AwayClaim = {
    result: ClaimResult;
    awayMs: number;
};

type NotificationState = {
    notifications: Notification[];
    status: "idle" | "loading" | "ready" | "error";
    awayClaim: AwayClaim | null;
};

export const notificationStore = createStore<NotificationState>({ notifications: [], status: "idle", awayClaim: null });

export const showAwayClaim = (awayClaim: AwayClaim) => notificationStore.setState({ awayClaim });

export const dismissAwayClaim = () => notificationStore.setState({ awayClaim: null });

const SUPPORTED_TYPES = {
    task_expired: true,
    announcement: true,
    quest_unlocked: true,
} satisfies Record<NotificationType, true>;

const isSupported = (n: Notification) => Object.hasOwn(SUPPORTED_TYPES, n.type);
const parseDates = (n: Notification): Notification => ({ ...n, createdAt: new Date(n.createdAt) });

export const loadNotifications = async () => {
    if (notificationStore.getState().status !== "ready") notificationStore.setState({ status: "loading" });
    try {
        const notifications = await request<Notification[]>("/gamedata/notifications");
        notificationStore.setState({ notifications: notifications.filter(isSupported).map(parseDates), status: "ready" });
    } catch (error) {
        notificationStore.setState({ status: "error" });
        throw error;
    }
};

export const dismissNotification = async (notificationId: string) => {
    const previous = notificationStore.getState().notifications;
    notificationStore.setState({ notifications: previous.filter((n) => n.id !== notificationId) });
    try {
        await request("/gamedata/notifications/dismiss", { method: "POST", body: JSON.stringify({ notificationId }) });
    } catch (error) {
        notificationStore.setState({ notifications: previous });
        throw error;
    }
};
