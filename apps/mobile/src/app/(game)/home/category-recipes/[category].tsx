import { FlatList, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { CATEGORIES, type CategoryId } from '@idlerpg/shared';
import { Screen } from '@/components/primitives/Screen';
import PageHeader from '@/components/primitives/PageHeader';
import { useStore } from '@/lib/store';
import { staticDataStore } from '@/stores/staticData';
import { GameDataUtil } from '@/util/game-data-util';
import { useMemo, useState } from 'react';
import CraftModal from '@/components/game/craft/CraftModal';
import { CategoryProgressCard } from '@/components/game/CategoryProgressCard';
import { SegmentedControl } from '@/components/primitives/SegmentedControl';
import { SwipeableTabs, useTabPosition } from '@/components/primitives/SwipeableTabs';
import { EquipmentTab } from '@/components/game/equipment/EquipmentTab';
import RecipeCard from '@/components/game/craft/RecipeCard';
import { groupRecipesByOutput, sortRecipeGroups, type RecipeGroup } from '@/components/game/craft/recipeGroups';

const RECIPES_TABS: readonly ("recipes" | "equipment")[] = ["recipes", "equipment"];

export default function RecipeScreen() {
    const { category, tab: initialTab } = useLocalSearchParams<{ category: string; tab?: string }>();
    const recipes = useStore(staticDataStore, (s) => s.recipes[category])
    const groups = useMemo(() => sortRecipeGroups(groupRecipesByOutput(recipes ?? [])), [recipes])

    const [selectedGroup, setSelectedGroup] = useState<RecipeGroup | null>(null)
    const [tab, setTab] = useState<"recipes" | "equipment">(initialTab === "equipment" ? "equipment" : "recipes")
    const position = useTabPosition(RECIPES_TABS, tab)


    return (
        <Screen edges={['top', 'left', 'right']} className="gap-2">
            <Stack.Screen options={{ fullScreenGestureEnabled: tab === "recipes" }} />
            <PageHeader name={CATEGORIES[category as CategoryId]?.name ?? GameDataUtil.capitalize(category)} backTo="/home/crafting"/>
            <CategoryProgressCard categoryId={category} />
            <SegmentedControl
                options={[
                    { value: "recipes", label: "Recipes", icon: "hammer-wrench" },
                    { value: "equipment", label: "Equipment", icon: "shield-sword-outline" },
                ]}
                value={tab}
                onChange={setTab}
                position={position}
            />
            <SwipeableTabs
                values={RECIPES_TABS}
                value={tab}
                onChange={setTab}
                position={position}
                backSwipe
                className="flex-1"
                renderPage={(page) => (
                    <View className="flex-1">
                        {page === "equipment" && <EquipmentTab categoryId={category} />}
                        {page === "recipes" && <FlatList
                            data={groups}
                            keyExtractor={(group) => group.key}
                            className="grow-0 rounded-md border border-border bg-surface"
                            ItemSeparatorComponent={() => <View className="h-px bg-border" />}
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => (
                                <RecipeCard group={item} onSelect={setSelectedGroup}/>
                            )}
                        />
                        }
                    </View>
                )}
            />
            {selectedGroup != null && 
                <CraftModal 
                    openModal={true}
                    setOpenModal={() => setSelectedGroup(null)}
                    group={selectedGroup}
                />}
        </Screen>
    );
}