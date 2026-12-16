import { useState } from "react";
import { Text, View } from "react-native";
import { LOTTERY_WINNER_SHARE, type LotteryOverview } from "@idlerpg/shared";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { ProgressBar } from "@/components/primitives/ProgressBar";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { Gold } from "@/components/game/Gold";
import { useNow } from "@/hooks/useNow";
import { GameDataUtil } from "@/util/game-data-util";
import { BuyTicketsModal } from "./BuyTicketsModal";

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <View className="w-1/2 gap-0.5 py-1.5">
            <SectionHeading>{label}</SectionHeading>
            {children}
        </View>
    );
}

const ticketShare = ({ yourTickets, totalTickets }: LotteryOverview) =>
    totalTickets > 0 ? `${((yourTickets / totalTickets) * 100).toFixed(1)}%` : "0%";

export function CurrentLotteryCard({ lottery }: { lottery: LotteryOverview }) {
    const [buyOpen, setBuyOpen] = useState(false);
    const msLeft = lottery.drawTime.getTime() - useNow(30_000);
    const open = msLeft > 0;

    return (
        <Card className="gap-2 p-3">
            <Text className="text-base font-semibold text-textPrimary">Lottery #{lottery.number}</Text>

            <View className="flex-row flex-wrap">
                <Stat label="Prize pool">
                    <Gold amount={lottery.prizePool} className="text-textPrimary text-sm font-semibold" iconSize={12} />
                </Stat>
                <Stat label="Draw in">
                    <Text className="text-textPrimary text-sm font-semibold">{open ? GameDataUtil.formatCountdown(msLeft) : "Drawing soon"}</Text>
                </Stat>
                <Stat label="Ticket price">
                    <Gold amount={lottery.ticketPrice} exact className="text-textPrimary text-sm font-semibold" iconSize={12} />
                </Stat>
                <Stat label="Ticket share">
                    <Text className="text-textPrimary text-sm font-semibold">{ticketShare(lottery)}</Text>
                </Stat>
            </View>

            <ProgressBar
                size="sm"
                label="Your tickets"
                showValue
                value={lottery.yourTickets}
                max={lottery.maxUserTickets}
                formatValue={(value, max) => `${value.toLocaleString()} / ${max.toLocaleString()}`}
            />

            <Text className="text-textMuted text-xs">
                {LOTTERY_WINNER_SHARE * 100}% of ticket holders win · higher places win more.
            </Text>

            <Button
                title={open ? "Buy tickets" : "Ticket sales closed"}
                fullWidth
                disabled={!open || lottery.yourTickets >= lottery.maxUserTickets}
                onPress={() => setBuyOpen(true)}
                size="md"
            />
            {buyOpen && <BuyTicketsModal lottery={lottery} onClose={() => setBuyOpen(false)} />}
        </Card>
    );
}
