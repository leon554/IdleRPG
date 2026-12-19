import { useEffect, type ReactNode } from 'react'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import Entypo from '@expo/vector-icons/Entypo'
import { colors } from '@/theme'

const TIMING = { duration: 220, easing: Easing.out(Easing.cubic) }

export const useExpandProgress = (expanded: boolean) => {
    const progress = useSharedValue(expanded ? 1 : 0)

    useEffect(() => {
        progress.value = withTiming(expanded ? 1 : 0, TIMING)
    }, [expanded, progress])

    return progress
}

export function Collapsible({ progress, children }: { progress: SharedValue<number>; children: ReactNode }) {
    const contentHeight = useSharedValue(0)

    const containerStyle = useAnimatedStyle(() => ({
        height: contentHeight.value * progress.value,
        opacity: progress.value,
    }))

    return (
        <Animated.View style={[{ overflow: 'hidden' }, containerStyle]}>
            <Animated.View
                style={{ position: 'absolute', left: 0, right: 0 }}
                onLayout={e => { contentHeight.value = e.nativeEvent.layout.height }}
            >
                {children}
            </Animated.View>
        </Animated.View>
    )
}

export function ExpandChevron({ progress, size = 20 }: { progress: SharedValue<number>; size?: number }) {
    const style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${progress.value * 180}deg` }],
    }))

    return (
        <Animated.View style={style}>
            <Entypo name='chevron-down' size={size} color={colors.textMuted} />
        </Animated.View>
    )
}
