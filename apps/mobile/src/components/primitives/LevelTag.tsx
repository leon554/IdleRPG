import { Text, View } from 'react-native'
import FontAwesome from '@expo/vector-icons/FontAwesome'
import { colors } from '@/theme'

export function LevelTag({ level, unlocked }: { level: number; unlocked: boolean }) {
    return (
        <View className='flex-row items-center gap-1'>
            {!unlocked && <FontAwesome name='lock' size={11} color={colors.textMuted} />}
            <Text className='text-textMuted text-xs font-medium'>Lv {level}</Text>
        </View>
    )
}
