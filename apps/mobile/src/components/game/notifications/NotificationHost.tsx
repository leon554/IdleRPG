import type { Notification } from "@idlerpg/shared";
import { useStore } from "@/lib/store";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { dismissAwayClaim, dismissNotification, notificationStore } from "@/stores/notifications";
import { TaskExpiredModal } from "./TaskExpiredModal";
import { AnnouncementModal } from "./AnnouncementModal";
import { AwayClaimModal } from "./AwayClaimModal";

export function NotificationHost() {
    const next = useStore(notificationStore, (s) => s.notifications[0]);
    const awayClaim = useStore(notificationStore, (s) => s.awayClaim);

    if (!next) {
        if (!awayClaim) return null;
        return <AwayClaimModal awayClaim={awayClaim} onClose={dismissAwayClaim} />;
    }

    const onDismiss = () => {
        dismissNotification(next.id).catch((error) => toast.error(errorMessage(error)));
    };

    return <NotificationModal key={next.id} notification={next} onDismiss={onDismiss} />;
}

function NotificationModal({ notification, onDismiss }: { notification: Notification; onDismiss: () => void }) {
    switch (notification.type) {
        case "task_expired":
            return <TaskExpiredModal payout={notification.payload} onClose={onDismiss} />;
        case "announcement":
            return <AnnouncementModal title={notification.payload.title} body={notification.payload.body} onClose={onDismiss} />;
    }
}
