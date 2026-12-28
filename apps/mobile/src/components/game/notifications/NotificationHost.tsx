import { QUESTS, type Notification } from "@idlerpg/shared";
import { useStore } from "@/lib/store";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { dismissAwayClaim, dismissNotification, notificationStore, type SupportedNotification } from "@/stores/notifications";
import { TaskExpiredModal } from "./TaskExpiredModal";
import { CraftFinishedModal } from "./CraftFinishedModal";
import { AnnouncementModal } from "./AnnouncementModal";
import { AwayClaimModal } from "./AwayClaimModal";
import { QuestUnlockedModal } from "./QuestUnlockedModal";
import { GlobalEffectStartedModal } from "./GlobalEffectStartedModal";
import { MarketUpdateModal, isMarketNotification, type MarketNotification } from "./MarketUpdateModal";

type QuestUnlockedNotification = Extract<Notification, { type: "quest_unlocked" }>;

type GlobalEffectNotification = Extract<Notification, { type: "global_effect_started" }>;

const isQuestUnlocked = (n: Notification): n is QuestUnlockedNotification => n.type === "quest_unlocked";

const isGlobalEffect = (n: Notification): n is GlobalEffectNotification => n.type === "global_effect_started";

const dismissAll = (notifications: Notification[]) => {
    Promise.all(notifications.map((n) => dismissNotification(n.id))).catch((error) => toast.error(errorMessage(error)));
};

export function NotificationHost() {
    const notifications = useStore(notificationStore, (s) => s.notifications);
    const awayClaim = useStore(notificationStore, (s) => s.awayClaim);
    const next = notifications[0];

    if (!next) {
        if (!awayClaim) return null;
        return <AwayClaimModal awayClaim={awayClaim} onClose={dismissAwayClaim} />;
    }

    if (isMarketNotification(next)) {
        const market = notifications.filter(isMarketNotification);
        return <MarketUpdateModal key={next.id} notifications={market} onClose={() => dismissAll(market)} />;
    }

    if (isQuestUnlocked(next)) {
        const unlocked = notifications.filter(isQuestUnlocked);
        const questIds = [...new Set(unlocked.flatMap((n) => n.payload.questIds))].filter((id) => Object.hasOwn(QUESTS, id));
        return <QuestUnlockedModal key={next.id} questIds={questIds} onClose={() => dismissAll(unlocked)} />;
    }

    if (isGlobalEffect(next)) {
        const started = notifications.filter(isGlobalEffect);
        return <GlobalEffectStartedModal key={next.id} effects={started.map((n) => n.payload)} onClose={() => dismissAll(started)} />;
    }

    return <NotificationModal key={next.id} notification={next} onDismiss={() => dismissAll([next])} />;
}

function NotificationModal({ notification, onDismiss }: { notification: Exclude<SupportedNotification, QuestUnlockedNotification | GlobalEffectNotification | MarketNotification>; onDismiss: () => void }) {
    switch (notification.type) {
        case "task_expired":
            return <TaskExpiredModal payout={notification.payload} onClose={onDismiss} />;
        case "craft_finished":
            return <CraftFinishedModal result={notification.payload} onClose={onDismiss} />;
        case "announcement":
            return <AnnouncementModal title={notification.payload.title} body={notification.payload.body} onClose={onDismiss} />;
    }
}
