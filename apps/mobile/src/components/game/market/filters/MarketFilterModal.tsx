import { View } from "react-native";
import { CATEGORIES, ITEM_KINDS, type CategoryId, type ItemKindId } from "@idlerpg/shared";
import { Button } from "@/components/primitives/Button";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { FilterChipGroup, type FilterOption } from "./FilterChipGroup";
import { countFilters, NO_FILTERS, type MarketFilters } from "./marketFilters";

const toOptions = <T extends string>(definitions: Record<T, { name: string }>): FilterOption<T>[] =>
    (Object.keys(definitions) as T[]).map((value) => ({ value, label: definitions[value].name }));

const KIND_OPTIONS = toOptions<ItemKindId>(ITEM_KINDS);
const SKILL_OPTIONS = toOptions<CategoryId>(CATEGORIES);

type MarketFilterModalProps = {
    visible: boolean;
    filters: MarketFilters;
    resultCount: number;
    onChange: (filters: MarketFilters) => void;
    onClose: () => void;
};

export function MarketFilterModal({ visible, filters, resultCount, onChange, onClose }: MarketFilterModalProps) {
    return (
        <Modal visible={visible} onClose={onClose} title="Filter items" className="gap-4">
            <FilterChipGroup title="Type" options={KIND_OPTIONS} selected={filters.kinds} onChange={(kinds) => onChange({ ...filters, kinds })} />
            <FilterChipGroup title="Skill" options={SKILL_OPTIONS} selected={filters.skills} onChange={(skills) => onChange({ ...filters, skills })} />
            <ModalFooter>
                <View className="flex-row gap-2">
                    <Button title="Clear" variant="secondary" disabled={countFilters(filters) === 0} onPress={() => onChange(NO_FILTERS)} />
                    <Button title={`Show ${resultCount} ${resultCount === 1 ? "item" : "items"}`} className="flex-1" onPress={onClose} />
                </View>
            </ModalFooter>
        </Modal>
    );
}
