import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Text, View } from "react-native";
import { RARITY_LIST, routeSwap, SWAP_FEE, type ResourceStack, type SwapAmountRange, type SwapRoute } from "@idlerpg/shared";
import { ModalFooter } from "@/components/primitives/Modal";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { Slider } from "@/components/primitives/Slider";
import { Skeleton } from "@/components/primitives/Skeleton";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { loadMarket, marketStore, swapItems } from "@/stores/market";
import { colors } from "@/theme";
import { GameDataUtil } from "@/util/game-data-util";
import { itemNameOf, itemRefOf } from "@/util/items";
import { Gold } from "@/components/game/Gold";
import { ItemIcon } from "../item/ItemIcon";
import { useSwapQuote } from "../market/useSwapQuote";
import { RarityStackCard } from "./RarityStackCard";

const exact = (n: number) => n.toLocaleString();
const compact = GameDataUtil.formatCompactNumber;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function useMarketSides(resourceId: string) {
    const summaries = useStore(marketStore, (s) => s.summaries);
    const status = useStore(marketStore, (s) => s.status);

    useEffect(() => {
        if (status === "idle") loadMarket().catch(() => {});
    }, [status]);

    return useMemo(() => {
        const rows = summaries.filter((s) => s.item.type === "resource" && s.item.id === resourceId);
        return {
            buying: new Set(rows.filter((s) => s.buy).map((s) => s.rarity.id)),
            selling: new Set(rows.filter((s) => s.sell).map((s) => s.rarity.id)),
        };
    }, [summaries, resourceId]);
}

export function ConvertPanel({ stacks, active }: { stacks: ResourceStack[]; active: boolean }) {
    const resource = stacks[0].resource;
    const name = itemNameOf(stacks[0]);
    const converting = useStore(marketStore, (s) => s.status === "loading");
    const { buying, selling } = useMarketSides(resource.id);
    const [sourceId, setSourceId] = useState<string | null>(null);
    const [targetId, setTargetId] = useState<string | null>(null);
    const [amount, setAmount] = useState<number | null>(null);

    const sources = [...stacks].filter((s) => buying.has(s.rarity.id)).sort((a, b) => a.rarity.tier - b.rarity.tier);
    const source = sources.find((s) => s.rarity.id === sourceId) ?? null;
    const targets = source ? RARITY_LIST.filter((r) => r.id !== source.rarity.id) : [];
    const target = targets.find((r) => r.id === targetId && selling.has(r.id)) ?? null;

    const quote = useSwapQuote({
        resourceId: resource.id,
        fromRarityId: source?.rarity.id ?? stacks[0].rarity.id,
        toRarityId: target?.id ?? null,
        owned: source?.quantity ?? 0,
    });
    const { range, orders } = quote;
    const chosen = range ? clamp(amount ?? range.min, range.min, range.max) : 0;
    const route = useMemo(() => (orders && chosen > 0 ? routeSwap({ ...orders, amount: chosen }) : null), [orders, chosen]);
    const ready = route?.ok ? route : null;

    const notice = ((): Notice | null => {
        if (!source) return null;
        if (!target) {
            return targets.some((r) => selling.has(r.id))
                ? { kind: "message", text: "Pick a rarity to convert into." }
                : { kind: "message", text: `No one is selling other rarities of ${name} right now.` };
        }
        if (quote.error) return { kind: "message", text: quote.error, onRetry: quote.retry };
        if (quote.loading) return { kind: "loading" };
        if (!ready) return { kind: "message", text: `The ${target.name} sell orders cost more than any amount of ${source.rarity.name} you can sell.` };
        return null;
    })();

    const selectSource = (id: string) => {
        setSourceId(id);
        setTargetId(null);
        setAmount(null);
    };

    const selectTarget = (id: string) => {
        setTargetId(id);
        setAmount(null);
    };

    const convert = async () => {
        if (!source || !target || !ready) return;
        try {
            const result = await swapItems({
                from: { resourceId: resource.id, rarityId: source.rarity.id },
                to: { resourceId: resource.id, rarityId: target.id },
                amount: chosen,
                minOutput: ready.output,
            });
            toast.success(`Converted ${exact(result.sold)} ${source.rarity.name} into ${exact(result.output)} ${target.name} ${itemNameOf(source)}`);
            setAmount(null);
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    if (sources.length === 0) {
        return <EmptyNote>No one has buy orders for the {name} rarities you own right now.</EmptyNote>;
    }

    return (
        <>
            <View className="gap-2">
                {sources.map((stack) => (
                    <RarityStackCard
                        key={stack.rarity.id}
                        stack={stack}
                        selected={stack.rarity.id === sourceId}
                        onPress={() => selectSource(stack.rarity.id)}
                    />
                ))}
            </View>

            {!source && <EmptyNote>Tap a rarity to convert it on the market.</EmptyNote>}

            {source && (
                <>
                    <Text className="text-textSecondary text-sm font-medium">Convert into</Text>
                    <View className="flex-row gap-2">
                        {targets.map((rarity) => {
                            const available = selling.has(rarity.id);
                            return (
                                <Card
                                    key={rarity.id}
                                    variant="raised"
                                    onPress={available ? () => selectTarget(rarity.id) : undefined}
                                    className={`flex-1 items-center gap-1 px-0.5 py-2 ${available ? "" : "opacity-40"}`}
                                    style={rarity.id === target?.id ? { borderColor: colors.primary } : undefined}
                                >
                                    <ItemIcon item={itemRefOf(source)} rarity={rarity} size={32} />
                                    <Text className="text-textSecondary text-[10px]" numberOfLines={1}>{rarity.name}</Text>
                                </Card>
                            );
                        })}
                    </View>

                    <AmountSection
                        notice={notice}
                        range={range}
                        amount={chosen}
                        onChange={setAmount}
                        route={ready}
                        sourceName={source.rarity.name}
                        targetName={target?.name ?? ""}
                    />
                </>
            )}

            {active && source && (
                <ModalFooter>
                    <Button
                        title={ready && target ? `Convert into ${compact(ready.output)} ${target.name}` : "Convert"}
                        fullWidth
                        loading={converting}
                        disabled={!ready || converting}
                        onPress={convert}
                    />
                </ModalFooter>
            )}
        </>
    );
}

type ReadyRoute = Extract<SwapRoute, { ok: true }>;

type Notice = { kind: "loading" } | { kind: "message"; text: string; onRetry?: () => void };

type AmountSectionProps = {
    notice: Notice | null;
    range: SwapAmountRange | null;
    amount: number;
    onChange: (amount: number) => void;
    route: ReadyRoute | null;
    sourceName: string;
    targetName: string;
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

function AmountSection({ notice, range, amount, onChange, route, sourceName, targetName }: AmountSectionProps) {
    const hidden = notice !== null;
    const sellOrders = route?.sellFills.length ?? 0;
    const buyOrders = route?.buyFills.length ?? 0;

    return (
        <View>
            <View className={`gap-3 ${hidden ? "opacity-0" : ""}`} pointerEvents={hidden ? "none" : "auto"} aria-hidden={hidden}>
                <Card variant="raised" className="gap-1 px-3 py-2.5">
                    <View className="flex-row items-center justify-between">
                        <Text className="text-textSecondary text-sm font-medium">Amount</Text>
                        <View className="flex-row items-center gap-2">
                            <Text className="text-textPrimary text-sm font-medium">
                                {exact(amount)} <Text className="text-textMuted">/ {exact(range?.max ?? 0)}</Text>
                            </Text>
                            <Button
                                title="Max"
                                variant="ghost"
                                size="sm"
                                disabled={!range || amount === range.max}
                                onPress={() => range && onChange(range.max)}
                            />
                        </View>
                    </View>
                    <Slider value={amount} min={range?.min ?? 0} max={range?.max ?? 0} onChange={onChange} disabled={!range} />
                </Card>

                <Card variant="raised" className="gap-1.5 px-3 py-2.5">
                    <QuoteRow label={`Sell ${exact(amount)} ${sourceName} to ${plural(sellOrders, "buy order")}`}>
                        <Gold amount={route?.gross ?? 0} exact className="text-textSecondary text-xs" />
                    </QuoteRow>
                    <QuoteRow label={`Conversion fee (${SWAP_FEE * 100}%)`}>
                        <Gold amount={route?.fee ?? 0} exact prefix="−" className="text-textSecondary text-xs" />
                    </QuoteRow>
                    <QuoteRow label={`Buy from ${plural(buyOrders, "sell order")}`}>
                        <Text className="text-textPrimary text-xs font-medium" numberOfLines={1}>×{exact(route?.output ?? 0)} {targetName}</Text>
                    </QuoteRow>
                    <QuoteRow label="Gold left over">
                        <Gold amount={route?.goldLeft ?? 0} exact className="text-textSecondary text-xs" />
                    </QuoteRow>
                </Card>
            </View>

            {notice?.kind === "loading" && (
                <View className="absolute inset-0">
                    <Skeleton height="100%" radius={6} raised />
                </View>
            )}

            {notice?.kind === "message" && (
                <Card variant="raised" className="absolute inset-0 items-center justify-center gap-2 px-4">
                    <Text className="text-textMuted text-xs text-center">{notice.text}</Text>
                    {notice.onRetry && (
                        <View>
                            <Button title="Retry" variant="ghost" size="sm" onPress={notice.onRetry} />
                        </View>
                    )}
                </Card>
            )}
        </View>
    );
}

function QuoteRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <View className="flex-row items-center justify-between gap-2">
            <Text className="text-textMuted text-xs flex-1" numberOfLines={1}>{label}</Text>
            {children}
        </View>
    );
}

function EmptyNote({ children }: { children: ReactNode }) {
    return <Text className="text-textMuted text-xs text-center">{children}</Text>;
}
