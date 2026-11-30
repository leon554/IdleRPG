import { Image, Text, View } from "react-native";
import { GameDataUtil } from "@/util/game-data-util";
import { pixelatedOnWeb, snapToPixelGrid } from "./item/pixelArt";

// Gold isn't an item, so its coin lives outside the item art (assets/ui) and has no rarity frame
const COIN_IMAGE = require("../../../assets/ui/coin.png");

// The coin on its own, e.g. as a Button's rightIcon. `size` is a target: it snaps to a size that keeps the art sharp,
// at most 2pt bigger (about the height of the text next to it).
export function CoinIcon({ size = 14 }: { size?: number }) {
    const px = snapToPixelGrid(size, size + 2);
    return (
        <Image
            source={COIN_IMAGE}
            style={[{ width: px, height: px }, pixelatedOnWeb]}
            resizeMode="contain"
            accessibilityLabel="gold"
        />
    );
}

type Props = {
    amount: number;
    exact?: boolean;         // 1,234 instead of 1.2k
    prefix?: string;         // text before the amount, e.g. "Listing fee "
    suffix?: string;         // text after the coin, e.g. " ea"
    className?: string;      // text style for every part
    iconSize?: number;
};

// An amount of gold: [prefix] 1.2k 🪙 [suffix], all in one text style
export function Gold({ amount, exact = false, prefix, suffix, className = "text-textMuted text-xs", iconSize }: Props) {
    return (
        <View className="flex-row items-center flex-wrap">
            {prefix && <Text className={className}>{prefix}</Text>}
            <Text className={className}>{exact ? amount.toLocaleString() : GameDataUtil.formatCompactNumber(amount)}</Text>
            <View className="ml-0.5"><CoinIcon size={iconSize} /></View>
            {suffix && <Text className={className}>{suffix}</Text>}
        </View>
    );
}
