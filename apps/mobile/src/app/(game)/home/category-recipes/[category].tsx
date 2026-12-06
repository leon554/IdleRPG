import { FlatList} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/primitives/Screen';
import PageHeader from '@/components/primitives/PageHeader';
import { useStore } from '@/lib/store';
import { staticDataStore } from '@/stores/staticData';
import { GameDataUtil } from '@/util/game-data-util';
import { useMemo, useState } from 'react';
import CraftModal from '@/components/game/craft/CraftModal';
import { CategoryProgressCard } from '@/components/game/CategoryProgressCard';
import { SegmentedControl } from '@/components/primitives/SegmentedControl';
import { EquipmentTab } from '@/components/game/equipment/EquipmentTab';
import RecipeCard from '@/components/game/craft/RecipeCard';
import { groupRecipesByOutput, type RecipeGroup } from '@/components/game/craft/recipeGroups';

export default function RecipeScreen() {
    const { category, tab: initialTab } = useLocalSearchParams<{ category: string; tab?: string }>();
    const recipes = useStore(staticDataStore, (s) => s.recipes[category])
    const groups = useMemo(() => groupRecipesByOutput(recipes ?? [])
        .sort((a, b) => a.recipes[0].recipe.levelRequirement - b.recipes[0].recipe.levelRequirement)
    , [recipes])

    const [selectedGroup, setSelectedGroup] = useState<RecipeGroup | null>(null)
    const [tab, setTab] = useState<"recipes" | "equipment">(initialTab === "equipment" ? "equipment" : "recipes")


    return (
        <Screen className="gap-2">
            <PageHeader name={GameDataUtil.capitalize(category)} onPrev={() => {router.replace("/(game)/home/crafting")}}/>
            <CategoryProgressCard categoryId={category} />
            <SegmentedControl
                options={[{ value: "recipes", label: "Recipes" }, { value: "equipment", label: "Equipment" }]}
                value={tab}
                onChange={setTab}
            />
            {tab === "equipment" && <EquipmentTab categoryId={category} />}
            {tab === "recipes" && <FlatList
                data={groups}
                keyExtractor={(group) => group.key}
                contentContainerStyle={{ gap: 8 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <RecipeCard group={item} onSelect={setSelectedGroup}/>
                )}
            />
            }
            {selectedGroup != null && 
                <CraftModal 
                    openModal={true}
                    setOpenModal={() => setSelectedGroup(null)}
                    group={selectedGroup}
                />}
        </Screen>
    );
}