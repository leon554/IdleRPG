import { FlatList, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { CATEGORIES, type CategoryId, type GatheringGroup } from '@idlerpg/shared';
import { Screen } from '@/components/primitives/Screen';
import PageHeader from '@/components/primitives/PageHeader';
import { useStore } from '@/lib/store';
import { staticDataStore } from '@/stores/staticData';
import { useState } from 'react';
import GatherModal from '@/components/game/gathering/GatherModal';
import { CategoryProgressCard } from '@/components/game/CategoryProgressCard';
import { SegmentedControl } from '@/components/primitives/SegmentedControl';
import { SwipeableTabs, useTabPosition } from '@/components/primitives/SwipeableTabs';
import { EquipmentTab } from '@/components/game/equipment/EquipmentTab';
import GatheringGroupCard from '@/components/game/gathering/GatheringGroupCard';

const GATHER_TABS: readonly ("gather" | "equipment")[] = ["gather", "equipment"];

export default function CategoryScreen() {
    const { category, tab: initialTab } = useLocalSearchParams<{ category: string; tab?: string }>();
    const ggsForCategory = useStore(staticDataStore, (s) => s.ggPerCategory[category]);

    const [selectedGatheringGroup, setSelectedGatheringGroup] = useState<GatheringGroup | null>(null)
    const [tab, setTab] = useState<"gather" | "equipment">(initialTab === "equipment" ? "equipment" : "gather")
    const position = useTabPosition(GATHER_TABS, tab)

    const ggs = ggsForCategory ?? [];
    const name = CATEGORIES[category as CategoryId]?.name ?? ggs[0]?.category ?? "Gathering";

    return (
        <Screen edges={['top', 'left', 'right']} className="gap-2">
            <Stack.Screen options={{ fullScreenGestureEnabled: tab === "gather" }} />
            <PageHeader name={name} backTo="/home/gathering"/>
            <CategoryProgressCard categoryId={category} />
            <SegmentedControl
                options={[
                    { value: "gather", label: "Gather", icon: "pickaxe" },
                    { value: "equipment", label: "Equipment", icon: "shield-sword-outline" },
                ]}
                value={tab}
                onChange={setTab}
                position={position}
            />
            <SwipeableTabs
                values={GATHER_TABS}
                value={tab}
                onChange={setTab}
                position={position}
                backSwipe
                className="flex-1"
                renderPage={(page) => (
                    <View className="flex-1">
                        {page === "equipment" && <EquipmentTab categoryId={category} />}
                        {page === "gather" && <FlatList
                            data={ggs}
                            keyExtractor={(gg) => String(gg.id)}
                            className="grow-0 rounded-md border border-border bg-surface"
                            ItemSeparatorComponent={() => <View className="h-px bg-border" />}
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => (
                               <GatheringGroupCard gatheringGroup={item} setSelectedGatheringGroup={setSelectedGatheringGroup}/>
                            )}
                        />
                        }
                    </View>
                )}
            />
            {selectedGatheringGroup && (
                <GatherModal
                    key={selectedGatheringGroup.id}
                    openModal
                    setOpenModal={(open) => {
                        if (!open) setSelectedGatheringGroup(null)
                    }}
                    categoryId={category}
                    selectedGatheringGroup={selectedGatheringGroup}
                />
            )}
        </Screen>
    );
}