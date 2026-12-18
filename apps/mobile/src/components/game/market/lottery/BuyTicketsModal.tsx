import { useState } from "react";
import { Text, View } from "react-native";
import type { LotteryOverview } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { AmountInput } from "@/components/primitives/AmountInput";
import { toast } from "@/components/primitives/Toast";
import { Gold } from "@/components/game/Gold";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { inventoryStore } from "@/stores/inventory";
import { buyTickets, lotteryStore } from "@/stores/lottery";

export function BuyTicketsModal({ lottery, onClose }: { lottery: LotteryOverview; onClose: () => void }) {
    const buying = useStore(lotteryStore, (s) => s.buying);
    const playerGold = useStore(inventoryStore, (s) => s.inventory?.gold ?? 0);

    const ticketsLeft = lottery.maxUserTickets - lottery.yourTickets;
    const affordable = Math.floor(playerGold / lottery.ticketPrice);
    const max = Math.min(ticketsLeft, affordable);

    const [amountText, setAmountText] = useState("1");
    const [amount, setAmount] = useState<number | null>(1);
    const cost = (amount ?? 0) * lottery.ticketPrice;

    const problem =
        ticketsLeft <= 0 ? "You already hold the maximum tickets for this lottery."
        : !amount ? "Enter how many tickets to buy."
        : amount > ticketsLeft ? `You can buy ${ticketsLeft.toLocaleString()} more tickets.`
        : cost > playerGold ? <Gold prefix="Not enough gold. You have " amount={playerGold} exact suffix="." className="text-danger text-xs" />
        : null;

    const buy = async () => {
        if (problem || !amount) return;
        try {
            await buyTickets(lottery.id, amount);
            toast.success(`Bought ${amount.toLocaleString()} ticket${amount === 1 ? "" : "s"} for Lottery #${lottery.number}`);
            onClose();
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <Modal visible onClose={onClose} title={`Lottery #${lottery.number}`} className="gap-3">
            <AmountInput
                label="Tickets"
                max={Math.max(1, max)}
                value={amountText}
                onChangeText={setAmountText}
                onChangeNumber={setAmount}
            />
            {typeof problem === "string" ? <Text className="text-danger text-xs">{problem}</Text> : problem}
            <View className="flex-row justify-between">
                <Text className="text-textMuted text-xs">
                    You hold {lottery.yourTickets.toLocaleString()} / {lottery.maxUserTickets.toLocaleString()}
                </Text>
                <Gold prefix="Cost " amount={cost} exact />
            </View>
            <ModalFooter>
                <Button title="Buy tickets" fullWidth loading={buying} disabled={!!problem} onPress={buy} size="md"/>
            </ModalFooter>
        </Modal>
    );
}
