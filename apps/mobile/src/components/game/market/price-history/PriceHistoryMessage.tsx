import { Text, View } from "react-native";
import { PriceHistorySkeleton } from "./PriceHistorySkeleton";

type MessageTone = "muted" | "error";

const TONE_TEXT_COLOR: Record<MessageTone, string> = {
    muted: "text-textMuted",
    error: "text-danger",
};

type PriceHistoryMessageProps = {
    message: string;
    tone?: MessageTone;
};

export function PriceHistoryMessage({ message, tone = "muted" }: PriceHistoryMessageProps) {
    return (
        <View>
            <View className="opacity-0" aria-hidden>
                <PriceHistorySkeleton pulse={false} />
            </View>

            <View className="absolute inset-0 items-center justify-center rounded-md border border-border px-6">
                <Text className={`text-center text-sm ${TONE_TEXT_COLOR[tone]}`}>{message}</Text>
            </View>
        </View>
    );
}
