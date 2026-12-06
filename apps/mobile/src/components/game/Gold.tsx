import { Image, Text, View } from "react-native";
import { GameDataUtil } from "@/util/game-data-util";
import { pixelatedOnWeb, snapToPixelGrid } from "./item/pixelArt";

const COIN_IMAGE = require("../../../assets/ui/coin.png");

export function CoinIcon({ size = 10 }: { size?: number }) {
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
    exact?: boolean;        
    prefix?: string;         
    suffix?: string;         
    className?: string;      
    iconSize?: number;
};

export function Gold({ amount, exact = false, prefix, suffix, className = "text-textMuted text-xs", iconSize }: Props) {
    return (
        <View className={`flex-row flex-nowrap items-center shrink-0 ${className}`}>
            {prefix && <Text className={`shrink-0 ${className}`}>{prefix}</Text>}
            <Text className={`shrink-0 ${className}`}>{exact ? amount.toLocaleString() : GameDataUtil.formatCompactNumber(amount)}</Text>
            <View className="ml-0.5 shrink-0"><CoinIcon size={iconSize} /></View>
            {suffix && <Text className={`shrink-0 ${className}`}>{suffix}</Text>}
        </View>
    );
}
