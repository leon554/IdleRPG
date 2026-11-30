import { Text, View } from "react-native";
import type { PricePoint } from "@idlerpg/shared";
import { Gold } from "@/components/game/Gold";
import { GameDataUtil } from "@/util/game-data-util";
import { PriceStat } from "./PriceStat";
import { summarizePoints } from "./priceStats";
import { STAT_VALUE_TEXT, STATS_ROW } from "./styles";

const VALUE_TEXT = `${STAT_VALUE_TEXT} text-textPrimary`;

export function PriceRangeStats({ points }: { points: PricePoint[] }) {
    const { low, high, volume, trades } = summarizePoints(points);

    return (
        <View className={STATS_ROW}>
            <PriceStat label="Low">
                <Gold amount={low} className={VALUE_TEXT} />
            </PriceStat>
            <PriceStat label="High">
                <Gold amount={high} className={VALUE_TEXT} />
            </PriceStat>
            <PriceStat label="Volume">
                <Text className={VALUE_TEXT}>{GameDataUtil.formatCompactNumber(volume)}</Text>
            </PriceStat>
            <PriceStat label="Trades">
                <Text className={VALUE_TEXT}>{GameDataUtil.formatCompactNumber(trades)}</Text>
            </PriceStat>
        </View>
    );
}
