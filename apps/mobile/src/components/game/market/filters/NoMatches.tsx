import type { ReactNode } from 'react'
import { View } from 'react-native'
import { EmptyState } from '@/components/primitives/EmptyState'
import { Button } from '@/components/primitives/Button'

type NoMatchesProps = {
    searching: boolean
    filtering: boolean
    onClearFilters: () => void
    fallback: ReactNode
}

export function NoMatches({ searching, filtering, onClearFilters, fallback }: NoMatchesProps) {
    if (filtering) {
        return (
            <View className='items-center pb-6'>
                <EmptyState title={searching ? "No items match your search and filters" : "No items match your filters"} />
                <Button title='Clear filters' variant='secondary' size='sm' className='self-center' onPress={onClearFilters} />
            </View>
        )
    }
    if (searching) return <EmptyState title="No items match your search" />
    return fallback
}
