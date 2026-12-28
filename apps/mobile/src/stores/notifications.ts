import { createStore } from "@/lib/store";
import { request } from "@/lib/api-service-layer/util";
import type { ClaimData, Notification, NotificationType } from "@idlerpg/shared";
import { refresh } from "./refresh";

export const AWAY_CLAIM_CYCLE_THRESHOLD = 5;

export type AwayClaim = {
    result: ClaimData;
    awayMs: number;
};

export type SupportedNotification = Exclude<Notification, { type: "lottery_drawn" }>;

type NotificationState = {
    notifications: SupportedNotification[];
    status: "idle" | "loading" | "ready" | "error";
    awayClaim: AwayClaim | null;
};

export const notificationStore = createStore<NotificationState>({ notifications: [], status: "idle", awayClaim: null });

export const showAwayClaim = (awayClaim: AwayClaim) => notificationStore.setState({ awayClaim });

export const dismissAwayClaim = () => notificationStore.setState({ awayClaim: null });

const SUPPORTED_TYPES = {
    market_order_filled: true,
    market_order_expired: true,
    market_private_offer: true,
    task_expired: true,
    craft_finished: true,
    announcement: true,
    quest_unlocked: true,
    global_effect_started: true,
} satisfies Record<SupportedNotification["type"], true>;

const isSupported = (n: Notification): n is SupportedNotification => Object.hasOwn(SUPPORTED_TYPES, n.type);
const parseDates = (n: SupportedNotification): SupportedNotification => ({ ...n, createdAt: new Date(n.createdAt) });

const MARKET_TYPES: ReadonlySet<NotificationType> = new Set(["market_order_filled", "market_order_expired", "market_private_offer"]);

const hasNew = (previous: SupportedNotification[], next: SupportedNotification[], matches: (n: SupportedNotification) => boolean) => {
    const seen = new Set(previous.map((n) => n.id));
    return next.some((n) => matches(n) && !seen.has(n.id));
};

export const loadNotifications = async () => {
    const { status, notifications: previous } = notificationStore.getState();
    if (status !== "ready") notificationStore.setState({ status: "loading" });
    try {
        const notifications = (await request<Notification[]>("/gamedata/notifications")).filter(isSupported).map(parseDates);
        notificationStore.setState({ notifications, status: "ready" });
        if (status === "ready" && hasNew(previous, notifications, (n) => MARKET_TYPES.has(n.type))) refresh("market", "inventory").catch(() => {});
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
