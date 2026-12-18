import { useState } from "react";
import { Text, View } from "react-native";
import type { EquipmentStack, ItemStack } from "@idlerpg/shared";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Card } from "@/components/primitives/Card";
import { Button } from "@/components/primitives/Button";
import { AmountInput } from "@/components/primitives/AmountInput";
import { SegmentedControl } from "@/components/primitives/SegmentedControl";
import { SwipeableTabs, useTabPosition } from "@/components/primitives/SwipeableTabs";
import { toast } from "@/components/primitives/Toast";
import { useStore } from "@/lib/store";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { inventoryStore, sellStack } from "@/stores/inventory";
import { GameDataUtil } from "@/util/game-data-util";
import { colors } from "@/theme";
import { EquipmentRarityStats } from "./EquipmentRarityStats";
import { ItemIcon } from "../item/ItemIcon";
import { itemNameOf, itemRefOf } from "@/util/items";
import { CoinIcon, Gold } from "@/components/game/Gold";
import { TOAST_TEXT } from "@/components/primitives/Toast";

const exact = (n: number) => n.toLocaleString();

type Tab = "owned" | "stats";
const ITEM_TABS: readonly Tab[] = ["owned", "stats"];

export function InventoryItemModal({ stacks, onClose }: { stacks: ItemStack[]; onClose: () => void }) {
    const [tab, setTab] = useState<Tab>("owned");
    const position = useTabPosition(ITEM_TABS, tab);
    const equipmentStacks = stacks.filter((s): s is EquipmentStack => s.type === "equipment");
    const isEquipment = equipmentStacks.length > 0;
    const total = stacks.reduce((sum, s) => sum + s.quantity, 0);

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

            {isEquipment && (
                <SegmentedControl<Tab>
                    options={[
                        { value: "owned", label: "Owned", icon: "package-variant-closed" },
                        { value: "stats", label: "Stats", icon: "chart-bar" },
                    ]}
                    value={tab}
                    onChange={setTab}
                    position={position}
                />
            )}

            {isEquipment ? (
                <SwipeableTabs
                    values={ITEM_TABS}
                    value={tab}
                    onChange={setTab}
                    position={position}
                    className="grow"
                    renderPage={(page) => page === "owned" ? (
                        <View className="gap-3">
                            <SellPanel stacks={stacks} active={tab === "owned"} />
                        </View>
                    ) : (
                        <EquipmentRarityStats stacks={equipmentStacks} />
                    )}
                />
            ) : (
                <View className="gap-3">
                    <SellPanel stacks={stacks} active />
                </View>
            )}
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
                {sorted.map((stack) => {
                    const isSelected = stack.rarity.id === selectedRarityId;
                    return (
                        <Card
                            key={stack.rarity.id}
                            variant="raised"
                            onPress={() => select(stack)}
                            className="flex-row items-center gap-2 px-3 py-2.5"
                            style={isSelected ? { borderColor: colors.primary } : undefined}
                        >
                            <ItemIcon item={itemRefOf(stack)} rarity={stack.rarity} size={36} />
                            <Text className="text-textSecondary flex-1">{stack.rarity.name}</Text>
                            <Text className="text-textPrimary font-medium">×{exact(stack.quantity)}</Text>
                            <View className="items-end">
                                <Gold prefix="Each " amount={GameDataUtil.getVendorSellPrice(stack)} />
                            </View>
                        </Card>
                    );
                })}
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
