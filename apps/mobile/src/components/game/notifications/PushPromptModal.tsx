import type { ReactNode } from "react";
import { Image, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { EQUIPMENT, RARITIES } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { ItemIcon } from "@/components/game/item/ItemIcon";
import { CoinIcon, Gold } from "@/components/game/Gold";
import { useStore } from "@/lib/store";
import { useMountHaptic } from "@/lib/haptics";
import { notificationStore } from "@/stores/notifications";
import { acceptPushPrompt, declinePushPrompt, pushPromptStore, type PushPromptGathering } from "@/stores/pushPrompt";

const APP_ICON = require("../../../../assets/icon.png");
const ICON_SIZE = 40;
const STAGGER_MS = 140;

const FALLBACK_GATHERING: PushPromptGathering = { item: { type: "resource", id: "iron" }, name: "Iron" };
const MARKET_ITEM = { type: "equipment" as const, id: "cobalt_pickaxe" };
const MARKET_NAME = EQUIPMENT.cobalt_pickaxe.name;

type PreviewProps = {
    index: number;
    icon: ReactNode;
    title: string;
    body: ReactNode;
    time: string;
};

function NotificationPreview({ index, icon, title, body, time }: PreviewProps) {
    return (
        <Animated.View
            entering={FadeInDown.delay(index * STAGGER_MS).duration(320)}
            className="flex-row items-center gap-3 rounded-xl bg-surfaceRaised border border-border px-3 py-2.5"
        >
            {icon}
            <View className="flex-1 gap-0.5">
                <View className="flex-row items-center gap-1.5">
                    <Image source={APP_ICON} style={{ width: 14, height: 14, borderRadius: 3 }} />
                    <Text className="text-textMuted text-[10px] font-semibold uppercase tracking-wider flex-1">IdleRPG</Text>
                    <Text className="text-textMuted text-[10px]">{time}</Text>
                </View>
                <Text className="text-textPrimary text-sm font-semibold" numberOfLines={1}>{title}</Text>
                {body}
            </View>
        </Animated.View>
    );
}

function LotteryIcon() {
    const color = RARITIES.legendary.color;
    return (
        <View
            className="items-center justify-center rounded-md overflow-hidden"
            style={{ width: ICON_SIZE, height: ICON_SIZE, borderWidth: 1, borderColor: color }}
        >
            <View className="absolute inset-0" style={{ backgroundColor: color, opacity: 0.1 }} />
            <CoinIcon size={24} />
        </View>
    );
}

export function PushPromptModal() {
    const visible = useStore(pushPromptStore, (s) => s.visible);
    const gathering = useStore(pushPromptStore, (s) => s.gathering) ?? FALLBACK_GATHERING;
    const otherModalOpen = useStore(notificationStore, (s) => s.notifications.length > 0 || s.awayClaim !== null);
    const showing = visible && !otherModalOpen;
    useMountHaptic(showing ? "selection" : null);

    if (!showing) return null;

    const accept = () => {
        acceptPushPrompt().catch((error) => console.warn("Push permission failed", error));
    };

    const decline = () => {
        declinePushPrompt().catch(() => {});
    };

    return (
        <Modal
            visible
            onClose={decline}
            dismissOnBackdrop={false}
            title="Never miss a haul"
            subtitle="Your adventure keeps going while you're away"
            className="gap-3"
        >
            <View className="gap-2 mt-1">
                <NotificationPreview
                    index={0}
                    time="now"
                    icon={<ItemIcon item={gathering.item} rarity={RARITIES.common} size={ICON_SIZE} />}
                    title="Gathering complete"
                    body={<Text className="text-textSecondary text-xs" numberOfLines={1}>Your {gathering.name} is ready to collect</Text>}
                />
                <NotificationPreview
                    index={1}
                    time="2h ago"
                    icon={<ItemIcon item={MARKET_ITEM} rarity={RARITIES.epic} size={ICON_SIZE} />}
                    title="Sell order filled"
                    body={<Gold amount={1250} exact prefix={`Sold ${RARITIES.epic.name} ${MARKET_NAME} for `} className="text-textSecondary text-xs" />}
                />
                <NotificationPreview
                    index={2}
                    time="yesterday"
                    icon={<LotteryIcon />}
                    title="Lottery #12 drawn"
                    body={<Gold amount={34000} exact prefix="You placed 2nd and won " className="text-textSecondary text-xs" />}
                />
            </View>
            <Text className="text-textSecondary text-sm">
                Get a ping when your gathering finishes, your market orders sell, or the lottery is drawn. No spam, only things that need you.
            </Text>
            <ModalFooter>
                <Button title="Turn on notifications" fullWidth onPress={accept} />
                <Button title="Maybe later" variant="secondary" fullWidth onPress={decline} />
            </ModalFooter>
        </Modal>
    );
}
