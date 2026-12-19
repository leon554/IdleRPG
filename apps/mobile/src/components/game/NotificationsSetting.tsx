import { useCallback, useEffect, useState } from 'react'
import { AppState, Linking, Pressable, Text, View } from 'react-native'
import Entypo from '@expo/vector-icons/Entypo'
import { colors } from '@/theme'
import { haptics } from '@/lib/haptics'
import { toast } from '@/components/primitives/Toast'
import { getPushPermissionState, requestPushPermission, type PushPermissionState } from '@/lib/push'
import { resetPushPromptForTesting } from '@/stores/pushPrompt'

const LABELS: Record<PushPermissionState, string> = {
    granted: 'On',
    denied: 'Off',
    undetermined: 'Not set up',
    unsupported: 'Not available here',
}

export default function NotificationsSetting() {
    const [state, setState] = useState<PushPermissionState | null>(null)

    const refreshState = useCallback(() => {
        getPushPermissionState().then(setState).catch(() => {})
    }, [])

    useEffect(() => {
        refreshState()
        const sub = AppState.addEventListener('change', (next) => {
            if (next === 'active') refreshState()
        })
        return () => sub.remove()
    }, [refreshState])

    const onPress = async () => {
        if (state === 'unsupported' || state === null) return
        haptics.tap()
        if (state === 'undetermined') {
            try {
                setState(await requestPushPermission())
            } catch {
                toast.error('Could not turn on notifications')
                refreshState()
            }
            return
        }
        await Linking.openSettings()
    }

    const onLongPress = __DEV__
        ? () => {
              resetPushPromptForTesting()
                  .then(() => toast.success('Push explainer reset'))
                  .catch(() => {})
          }
        : undefined

    return (
        <Pressable
            onPress={onPress}
            onLongPress={onLongPress}
            disabled={state === 'unsupported'}
            accessibilityRole='button'
            accessibilityLabel={`Notifications, ${state ? LABELS[state] : 'loading'}`}
            className='flex-row items-center justify-between active:opacity-60'
        >
            <Text className='text-textPrimary font-medium'>Notifications</Text>
            <View className='flex-row items-center gap-1'>
                <Text className='text-textMuted text-sm'>{state ? LABELS[state] : ''}</Text>
                {state !== 'unsupported' && <Entypo name='chevron-right' size={18} color={colors.textMuted} />}
            </View>
        </Pressable>
    )
}
