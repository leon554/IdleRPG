import { View } from 'react-native'
import { TextBox } from '@/components/primitives/TextBox'
import { CreateOrderButton } from './CreateOrderButton'

type MarketSearchBarProps = {
    search: string
    onSearchChange: (search: string) => void
}

export default function MarketSearchBar({ search, onSearchChange }: MarketSearchBarProps) {
    return (
        <View className='flex-row items-stretch gap-2'>
            <View className='flex-1'>
                <TextBox
                    placeholder='Search items'
                    value={search}
                    onChangeText={onSearchChange}
                />
            </View>
            <CreateOrderButton />
        </View>
    )
}
