import { Expo, type ExpoPushMessage } from "expo-server-sdk";
import {
    EQUIPMENT,
    formatEffect,
    QUESTS,
    isQuestId,
    RARITIES,
    RESOURCES,
    type MarketNotificationItem,
    type NotificationPayloads,
    type NotificationType,
} from "@idlerpg/shared";
import { env } from "../../env.js";
import { getLogger } from "../../logging/requestContext.js";
import { HOUR_MS, NOTIFICATION, TASK } from "../../constants.js";
import * as notificationRepo from "./notification.repository.js";

export type PushContent = { title: string; body: string; url: string };

const expo = new Expo({ accessToken: env.expoAccessToken });

const fmt = (n: number) => n.toLocaleString("en-US");

const ordinal = (n: number) => {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    return `${n}${({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"}`;
};

function itemLabel({ type, id, rarityId }: MarketNotificationItem): string {
    const name = type === "resource"
        ? (Object.hasOwn(RESOURCES, id) ? RESOURCES[id as keyof typeof RESOURCES].itemName : "item")
        : (Object.hasOwn(EQUIPMENT, id) ? EQUIPMENT[id as keyof typeof EQUIPMENT].name : "item");
    const rarity = Object.hasOwn(RARITIES, rarityId) ? RARITIES[rarityId as keyof typeof RARITIES].name : null;
    return rarity ? `${rarity} ${name}` : name;
}

function questName(id: string): string {
    return isQuestId(id) ? QUESTS[id].name : "a new quest";
}

const PUSH_CONTENT: { [T in NotificationType]: (p: NotificationPayloads[T]) => PushContent } = {
    market_order_filled: (p) => {
        const verb = p.orderType === "sell" ? "Sold" : "Bought";
        const left = p.remainingQuantity > 0 ? ` (${fmt(p.remainingQuantity)} still listed)` : "";
        return {
            title: p.orderType === "sell" ? "Sell order filled" : "Buy order filled",
            body: `${verb} ${fmt(p.quantity)}× ${itemLabel(p.item)} for ${fmt(p.total)} gold${left}`,
            url: "/market",
        };
    },
    market_private_offer: (p) => ({
        title: "Private offer",
        body: p.orderType === "sell"
            ? `${p.fromUserName} offers you ${fmt(p.quantity)}× ${itemLabel(p.item)} at ${fmt(p.unitPrice)} gold each`
            : `${p.fromUserName} wants to buy ${fmt(p.quantity)}× ${itemLabel(p.item)} from you at ${fmt(p.unitPrice)} gold each`,
        url: "/market",
    }),
    market_order_expired: (p) => {
        const refund = p.goldReturned > 0 ? `, ${fmt(p.goldReturned)} gold returned` : "";
        return {
            title: "Market order expired",
            body: `Your ${p.orderType} order for ${itemLabel(p.item)} expired with ${fmt(p.unfilledQuantity)} unfilled${refund}`,
            url: "/market",
        };
    },
    task_expired: (p) => ({
        title: "Task stopped",
        body: `Your task stopped after ${TASK.MAX_AWAY_TIME_MS / HOUR_MS} hours away. Everything it earned was collected, including ${fmt(p.xp)} XP`,
        url: "/home",
    }),
    craft_finished: (p) => ({
        title: "Crafting finished",
        body: p.completedCount < p.craftCount
            ? `Made ${fmt(p.completedCount)} of ${fmt(p.craftCount)} ${p.recipeName} crafts before the materials ran out`
            : p.craftCount === 1
                ? `Your ${p.recipeName} craft is done and in your inventory`
                : `All ${fmt(p.craftCount)} ${p.recipeName} crafts are done and in your inventory`,
        url: "/home",
    }),
    quest_unlocked: (p) => ({
        title: p.questIds.length > 1 ? "New quests unlocked" : "New quest unlocked",
        body: p.questIds.length > 1 ? `${p.questIds.length} new quests are ready` : `${questName(p.questIds[0])} is ready`,
        url: "/home",
    }),
    lottery_drawn: (p) => ({
        title: `Lottery #${p.lotteryNumber} drawn`,
        body: p.place !== null
            ? `You placed ${ordinal(p.place)} and won ${fmt(p.goldWon)} gold!`
            : p.ticketsBought > 0
                ? "No win this time. Better luck in the next draw"
                : "See the results in the market",
        url: "/market",
    }),
    global_effect_started: (p) => ({
        title: "Global effect started",
        body: `${formatEffect(p.effect)} is now active`,
        url: "/home",
    }),
    announcement: (p) => ({ title: p.title, body: p.body, url: "/home" }),
};

export function pushContentFor<T extends NotificationType>(type: T, payload: NotificationPayloads[T]): PushContent {
    return PUSH_CONTENT[type](payload);
}

export async function sendPendingPushes(): Promise<number> {
    const since = new Date(Date.now() - NOTIFICATION.PUSH_MAX_AGE_MS);
    const rows = await notificationRepo.findUnpushedNotifications(since, NOTIFICATION.PUSH_BATCH_SIZE);
    if (rows.length === 0) return 0;

    const recipientIds = [...new Set(rows.map((r) => r.recipientId!))];
    const tokens = await notificationRepo.findPushTokensForUsers(recipientIds);
    const tokensByUser = new Map<string, string[]>();
    for (const { userId, token } of tokens) {
        if (!Expo.isExpoPushToken(token)) continue;
        tokensByUser.set(userId, [...(tokensByUser.get(userId) ?? []), token]);
    }

    const messages: ExpoPushMessage[] = [];
    const notificationIdsByMessage: string[] = [];
    const noDevice: string[] = [];

    for (const row of rows) {
        const userTokens = tokensByUser.get(row.recipientId!);
        if (!userTokens?.length) {
            noDevice.push(row.id);
            continue;
        }
        const content = pushContentFor(row.type, row.payload as NotificationPayloads[typeof row.type]);
        for (const to of userTokens) {
            messages.push({
                to,
                title: content.title,
                body: content.body,
                data: { url: content.url, notificationId: row.id },
                sound: "default",
            });
            notificationIdsByMessage.push(row.id);
        }
    }

    await notificationRepo.markNotificationsPushed(noDevice);

    const log = getLogger();
    const sent = new Set<string>();
    const failed = new Set<string>();
    const deadTokens: string[] = [];
    let offset = 0;

    for (const chunk of expo.chunkPushNotifications(messages)) {
        const ids = notificationIdsByMessage.slice(offset, offset + chunk.length);
        offset += chunk.length;
        try {
            const tickets = await expo.sendPushNotificationsAsync(chunk);
            tickets.forEach((ticket, i) => {
                sent.add(ids[i]);
                if (ticket.status === "error") {
                    if (ticket.details?.error === "DeviceNotRegistered") deadTokens.push(chunk[i].to as string);
                    else log.warn({ error: ticket.details?.error, message: ticket.message }, "push ticket error");
                }
            });
        } catch (err) {
            log.error({ err }, "push chunk failed");
            ids.forEach((id) => failed.add(id));
        }
    }

    await notificationRepo.markNotificationsPushed([...sent].filter((id) => !failed.has(id)));
    await notificationRepo.deletePushTokens(deadTokens);
    return sent.size;
}
