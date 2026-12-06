import { Screen } from '@/components/primitives/Screen'
import PageHeader from '@/components/primitives/PageHeader'
import { FlatList } from 'react-native'
import { Card } from '@/components/primitives/Card'
import { Text, View} from "react-native";
import Entypo from '@expo/vector-icons/Entypo';
import { router } from 'expo-router'
import { useStore } from '@/lib/store'
import { staticDataStore } from '@/stores/staticData'
import { GameDataUtil } from '@/util/game-data-util'
import { levelOf, progressStore } from '@/stores/progress'

export default function Crafting() {
    const recipes = useStore(staticDataStore, (s) => s.recipes)
    const progress = useStore(progressStore, (p) => p.progress)

    return (
        <Screen className="gap-2">
            <PageHeader name="Crafting" onPrev={() => router.replace("/(game)/home")}/>
            <FlatList
                data={Object.entries(recipes)}
                keyExtractor={(item) => item[0]}
                contentContainerStyle={{ gap: 8 }}
                renderItem={({ item }) => {
                    return(
                        <Card className='flex-row items-center justify-between p-3'
                            onPress={() => router.push(`/home/category-recipes/${item[0]}`)}
                        >   
                            <View className='flex-row items-center gap-2'>
                                <Text className='text-textPrimary'>
                                    {GameDataUtil.capitalize(item[0])}
                                </Text>
                                <Text className='text-textMuted text-xs'>
                                    Lv {levelOf(progress, item[1][0].categoryId)}
                                </Text>
                            </View>
                            <Entypo name="chevron-right" size={24} className='text-textSecondary'/>
                        </Card>
                    )
                }}
            />
        </Screen>
    )
}
