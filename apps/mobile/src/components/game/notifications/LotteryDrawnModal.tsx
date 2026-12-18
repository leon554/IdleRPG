import { Text, View } from "react-native";
import type { NotificationPayloads } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { Gold } from "../Gold";
import { useMountHaptic } from "@/lib/haptics";

type LotteryResult = NotificationPayloads["lottery_drawn"];

const ordinal = (n: number) => {
    const suffixes: Record<string, string> = { one: "st", two: "nd", few: "rd", other: "th" };
    return `${n}${suffixes[new Intl.PluralRules("en", { type: "ordinal" }).select(n)]}`;
};

const plural = (count: number, unit: string) => `${count.toLocaleString()} ${unit}${count === 1 ? "" : "s"}`;

export function LotteryDrawnModal({ result, onClose }: { result: LotteryResult; onClose: () => void }) {
    const won = result.place !== null;
    useMountHaptic(won ? "success" : null);
    const title = won ? "You won the lottery!" : `Lottery #${result.lotteryNumber} drawn`;

    return (
        <Modal visible onClose={onClose} title={title} className="gap-3">
            <Text className="text-textSecondary text-sm">
                {won
                    ? `You placed ${ordinal(result.place!)} in Lottery #${result.lotteryNumber}.`
                    : "None of your tickets won this time. Better luck in the next draw."}
            </Text>
            {won && (
                <View className="flex-row items-center gap-1">
                    <Text className="text-textPrimary text-base">You won</Text>
                    <Gold amount={result.goldWon} exact className="text-textPrimary text-base" iconSize={14} />
                </View>
            )}
            <Text className="text-textMuted text-xs">
                You held {plural(result.ticketsBought, "ticket")} of {plural(result.totalTickets, "ticket")} sold.
            </Text>
            <ModalFooter>
                <Button title={won ? "Collect" : "Got it"} fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
