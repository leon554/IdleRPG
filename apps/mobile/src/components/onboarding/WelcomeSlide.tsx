import { Text, View } from "react-native";
import { RARITIES } from "@idlerpg/shared";
import { ItemIcon } from "@/components/game/item/ItemIcon";
import type { WelcomeSlideDef } from "./slides";

const ICON_SIZE = 72;

export function WelcomeSlide({ slide, width }: { slide: WelcomeSlideDef; width: number }) {
    return (
        <View style={{ width }} className="flex-1 items-center justify-center gap-10 px-8">
            <View className="flex-row flex-wrap justify-center gap-4" style={{ width: ICON_SIZE * 2 + 16 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {slide.items.map(({ item, rarity }) => (
                    <ItemIcon key={item.id} item={item} rarity={RARITIES[rarity]} size={ICON_SIZE} />
                ))}
            </View>
            <View className="gap-3">
                <Text accessibilityRole="header" className="text-center text-2xl font-bold text-textPrimary">
                    {slide.title}
                </Text>
                <Text className="text-center text-base leading-6 text-textSecondary">{slide.body}</Text>
            </View>
        </View>
    );
}
