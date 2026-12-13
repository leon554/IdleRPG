import { Text, View } from "react-native";
import { CATEGORIES, RARITIES, type QuestReward } from "@idlerpg/shared";
import { ItemIcon } from "@/components/game/item/ItemIcon";
import { CoinIcon } from "@/components/game/Gold";
import { GameDataUtil } from "@/util/game-data-util";

const rewardKey = (reward: QuestReward) => {
    if (reward.type === "resource") return `resource:${reward.resourceId}:${reward.rarityId}`;
    if (reward.type === "equipment") return `equipment:${reward.equipmentId}:${reward.rarityId}`;
    if (reward.type === "xp") return `xp:${reward.categoryId}`;
    return "gold";
};

function RewardChip({ reward, iconSize }: { reward: QuestReward; iconSize: number }) {
    if (reward.type === "gold") {
        return (
            <View className="flex-row items-center gap-1 rounded-md border border-border px-1.5 py-1">
                <CoinIcon size={12} />
                <Text className="text-xs font-semibold text-textSecondary">{GameDataUtil.formatCompactNumber(reward.amount)}</Text>
            </View>
        );
    }

    if (reward.type === "xp") {
        return (
            <View className="rounded-md border border-border px-1.5 py-1">
                <Text className="text-xs font-semibold text-textSecondary">
                    +{GameDataUtil.formatCompactNumber(reward.amount)} {CATEGORIES[reward.categoryId].name} XP
                </Text>
            </View>
        );
    }

    const item = reward.type === "resource"
        ? { type: "resource" as const, id: reward.resourceId }
        : { type: "equipment" as const, id: reward.equipmentId };

    return (
        <View className="flex-row items-center gap-1.5">
            <ItemIcon item={item} rarity={RARITIES[reward.rarityId]} size={iconSize} />
            <Text className="text-xs font-semibold text-textSecondary">×{GameDataUtil.formatCompactNumber(reward.amount)}</Text>
        </View>
    );
}

type QuestRewardsProps = {
    rewards: QuestReward[];
    centered?: boolean;
    iconSize?: number;
};

const isItem = (reward: QuestReward) => reward.type === "resource" || reward.type === "equipment";

export function QuestRewards({ rewards, centered = false, iconSize = 32 }: QuestRewardsProps) {
    const ordered = [...rewards.filter(isItem), ...rewards.filter((reward) => !isItem(reward))];

    return (
        <View className={`flex-row flex-wrap items-center gap-2 ${centered ? "justify-center" : ""}`}>
            {ordered.map((reward) => (
                <RewardChip key={rewardKey(reward)} reward={reward} iconSize={iconSize} />
            ))}
        </View>
    );
}
