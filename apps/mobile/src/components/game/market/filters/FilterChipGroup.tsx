import { View } from "react-native";
import { SectionHeading } from "@/components/primitives/SectionHeading";
import { FilterChip } from "./FilterChip";
import { toggleOption } from "./marketFilters";

export type FilterOption<T extends string> = { value: T; label: string };

type FilterChipGroupProps<T extends string> = {
    title: string;
    options: readonly FilterOption<T>[];
    selected: readonly T[];
    onChange: (selected: T[]) => void;
};

export function FilterChipGroup<T extends string>({ title, options, selected, onChange }: FilterChipGroupProps<T>) {
    return (
        <View className="gap-2">
            <SectionHeading>{title}</SectionHeading>
            <View className="flex-row flex-wrap gap-2">
                {options.map(({ value, label }) => (
                    <FilterChip
                        key={value}
                        label={label}
                        selected={selected.includes(value)}
                        onPress={() => onChange(toggleOption(selected, value))}
                    />
                ))}
            </View>
        </View>
    );
}
