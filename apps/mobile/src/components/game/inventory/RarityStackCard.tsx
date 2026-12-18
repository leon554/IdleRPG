import type { ReactNode } from "react";
import { Text } from "react-native";
import type { ItemStack } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { colors } from "@/theme";
import { itemRefOf } from "@/util/items";
import { ItemIcon } from "../item/ItemIcon";

type Props = {
    stack: ItemStack;
    selected: boolean;
    onPress: () => void;
    children?: ReactNode;
};

export function RarityStackCard({ stack, selected, onPress, children }: Props) {
    return (
        <Card
            variant="raised"
            onPress={onPress}
            className="flex-row items-center gap-2 px-3 py-2.5"
            style={selected ? { borderColor: colors.primary } : undefined}
        >
            <ItemIcon item={itemRefOf(stack)} rarity={stack.rarity} size={36} />
            <Text className="text-textSecondary flex-1">{stack.rarity.name}</Text>
            <Text className="text-textPrimary font-medium">×{stack.quantity.toLocaleString()}</Text>
            {children}
        </Card>
    );
}
