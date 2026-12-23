import { Text, View } from "react-native";
import { CATEGORIES, RARITIES, type QuestReward } from "@idlerpg/shared";
import { ItemIcon } from "@/components/game/item/ItemIcon";
import { CoinIcon } from "@/components/game/Gold";
import { RewardFlow } from "@/components/game/RewardFlow";
import { RewardPanel } from "@/components/game/RewardPanel";
import { GameDataUtil } from "@/util/game-data-util";

const rewardKey = (reward: QuestReward) => {
    if (reward.type === "resource") return `resource:${reward.resourceId}:${reward.rarityId}`;
    if (reward.type === "equipment") return `equipment:${reward.equipmentId}:${reward.rarityId}`;
    if (reward.type === "xp") return `xp:${reward.categoryId}`;
    return "gold";
};

function RewardChip({ reward, iconSize, onRaised }: { reward: QuestReward; iconSize: number; onRaised: boolean }) {
    if (reward.type === "gold") {
        return (
            <RewardPanel height={iconSize} onRaised={onRaised}>
                <CoinIcon size={12} />
                <Text className="text-xs font-semibold text-textSecondary">{GameDataUtil.formatCompactNumber(reward.amount)}</Text>
            </RewardPanel>
        );
    }

    if (reward.type === "xp") {
        return (
            <RewardPanel height={iconSize} onRaised={onRaised}>
                <Text className="text-xs font-semibold text-textSecondary">
                    +{GameDataUtil.formatCompactNumber(reward.amount)} {CATEGORIES[reward.categoryId].name} XP
                </Text>
            </RewardPanel>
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
    onRaised?: boolean;
};

const isItem = (reward: QuestReward) => reward.type === "resource" || reward.type === "equipment";

export function QuestRewards({ rewards, centered = false, iconSize = 32, onRaised = false }: QuestRewardsProps) {
    const ordered = [...rewards.filter((reward) => !isItem(reward)), ...rewards.filter(isItem)];

    return (
        <RewardFlow centered={centered} inToast={onRaised}>
            {ordered.map((reward) => (
                <RewardChip key={rewardKey(reward)} reward={reward} iconSize={iconSize} onRaised={onRaised} />
            ))}
        </RewardFlow>
    );
}
