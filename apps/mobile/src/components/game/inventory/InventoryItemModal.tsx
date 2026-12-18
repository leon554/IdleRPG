import { useState } from "react";
import { Text, View } from "react-native";
import type { EquipmentStack, ItemStack, ResourceStack } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";
import { AmountInput } from "@/components/primitives/AmountInput";
import { SegmentedControl, type SegmentedControlOption } from "@/components/primitives/SegmentedControl";
import { SwipeableTabs, useTabPosition } from "@/components/primitives/SwipeableTabs";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { inventoryStore, sellStack } from "@/stores/inventory";
import { GameDataUtil } from "@/util/game-data-util";
import { EquipmentRarityStats } from "./EquipmentRarityStats";
import { ConvertPanel } from "./ConvertPanel";
import { RarityStackCard } from "./RarityStackCard";
import { ItemIcon } from "../item/ItemIcon";
import { itemNameOf, itemRefOf } from "@/util/items";
import { CoinIcon, Gold } from "@/components/game/Gold";
import { TOAST_TEXT } from "@/components/primitives/Toast";

const exact = (n: number) => n.toLocaleString();

type Tab = "owned" | "stats" | "convert";
const EQUIPMENT_TABS: readonly Tab[] = ["owned", "stats"];
const RESOURCE_TABS: readonly Tab[] = ["owned", "convert"];

const TAB_OPTIONS: Record<Tab, SegmentedControlOption<Tab>> = {
    owned: { value: "owned", label: "Owned", icon: "package-variant-closed" },
    stats: { value: "stats", label: "Stats", icon: "chart-bar" },
    convert: { value: "convert", label: "Convert", icon: "swap-horizontal" },
};

export function InventoryItemModal({ stacks, onClose }: { stacks: ItemStack[]; onClose: () => void }) {
    const [tab, setTab] = useState<Tab>("owned");
    const equipmentStacks = stacks.filter((s): s is EquipmentStack => s.type === "equipment");
    const resourceStacks = stacks.filter((s): s is ResourceStack => s.type === "resource");
    const isEquipment = equipmentStacks.length > 0;
    const tabs = isEquipment ? EQUIPMENT_TABS : RESOURCE_TABS;
    const position = useTabPosition(tabs, tab);
    const total = stacks.reduce((sum, s) => sum + s.quantity, 0);

    const renderPage = (page: Tab) => {
        if (page === "stats") return <EquipmentRarityStats stacks={equipmentStacks} />;
        if (page === "convert") return <ConvertPanel stacks={resourceStacks} active={tab === "convert"} />;
        return <SellPanel stacks={stacks} active={tab === "owned"} />;
    };

    return (
        <Modal visible onClose={onClose} title={itemNameOf(stacks[0])} className="gap-3">
            <View className="flex-row items-center gap-3">
                <ItemIcon item={itemRefOf(stacks[0])} size={48} />
                <Text className="text-textSecondary text-sm flex-1">{exact(total)} owned</Text>
            </View>

            {isEquipment && (
                <Text className="text-textMuted text-xs">
                    Used in: <Text className="text-textSecondary">{GameDataUtil.formatEquipmentCategories(equipmentStacks[0].equipment.categoryIds)}</Text>
                </Text>
            )}

            <SegmentedControl<Tab>
                options={tabs.map((t) => TAB_OPTIONS[t])}
                value={tab}
                onChange={setTab}
                position={position}
            />

            <SwipeableTabs
                values={tabs}
                value={tab}
                onChange={setTab}
                position={position}
                className="grow"
                renderPage={(page) => <View className="gap-3">{renderPage(page)}</View>}
            />
        </Modal>
    );
}

function SellPanel({ stacks, active }: { stacks: ItemStack[]; active: boolean }) {
    const selling = useStore(inventoryStore, (s) => s.selling);
    const [selectedRarityId, setSelectedRarityId] = useState<string | null>(stacks.length === 1 ? stacks[0].rarity.id : null);
    const [amountText, setAmountText] = useState("");
    const [amount, setAmount] = useState<number | null>(null);

    const sorted = [...stacks].sort((a, b) => a.rarity.tier - b.rarity.tier);
    const selected = sorted.find((s) => s.rarity.id === selectedRarityId) ?? null;
    const unitPrice = selected ? GameDataUtil.getVendorSellPrice(selected) : 0;
    const canSell = selected !== null && amount !== null && amount >= 1 && amount <= selected.quantity;

    const setAmountValue = (value: number | null) => {
        setAmount(value);
        setAmountText(value === null ? "" : String(value));
    };

    const select = (stack: ItemStack) => {
        setSelectedRarityId(stack.rarity.id);
        setAmountValue(null);
    };

    const sell = async () => {
        if (!selected || !canSell || amount === null) return;
        try {
            const result = await sellStack(selected, amount);
            toast.success(<Gold prefix={`Sold ${exact(amount)} ${selected.rarity.name} ${itemNameOf(selected)} for `} amount={result.goldEarned} className={TOAST_TEXT} />);
            if (result.remainingQuantity === 0) setSelectedRarityId(null);
            setAmountValue(null);
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    return (
        <>
            <View className="gap-2">
                {sorted.map((stack) => (
                    <RarityStackCard
                        key={stack.rarity.id}
                        stack={stack}
                        selected={stack.rarity.id === selectedRarityId}
                        onPress={() => select(stack)}
                    >
                        <View className="items-end">
                            <Gold prefix="Each " amount={GameDataUtil.getVendorSellPrice(stack)} />
                        </View>
                    </RarityStackCard>
                ))}
            </View>

            {selected ? (
                <>
                    <AmountInput
                        placeholder="Amount"
                        max={selected.quantity}
                        value={amountText}
                        onChangeText={setAmountText}
                        onChangeNumber={setAmount}
                    />
                    {active && (
                        <ModalFooter>
                            <Button
                                title={canSell
                                    ? `Sell ${GameDataUtil.formatCompactNumber(amount)} ${selected.rarity.name} for ${GameDataUtil.formatCompactNumber(unitPrice * amount!)}`
                                    : `Sell ${selected.rarity.name}`}
                                rightIcon={canSell ? <CoinIcon /> : undefined}
                                fullWidth
                                loading={selling}
                                disabled={!canSell || selling}
                                onPress={sell}
                            />
                        </ModalFooter>
                    )}
                </>
            ) : (
                <Text className="text-textMuted text-xs text-center">Tap a rarity to sell it.</Text>
            )}
        </>
    );
}
