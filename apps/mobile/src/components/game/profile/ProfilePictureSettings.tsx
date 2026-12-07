import { useState } from 'react'
import { View, Text } from 'react-native'
import { withRandomColor, withRandomShape } from '@idlerpg/shared'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Button } from '@/components/primitives/Button'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { toast } from '@/components/primitives/Toast'
import { GameDataUtil } from '@/util/game-data-util'

export default function ProfilePictureSettings() {
    const auth = useAuth()
    const savedProfileString = auth.user?.profileString ?? ''
    const [draft, setDraft] = useState(savedProfileString)
    const [saving, setSaving] = useState(false)

    const hasChanges = draft !== savedProfileString
    const name = GameDataUtil.capitalize(auth.user?.userName ?? 'Adventurer')

    const save = async () => {
        setSaving(true)
        try {
            await auth.updateProfileString(draft)
            toast.success('Avatar saved')
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    return (
        <View className='items-center gap-4'>
            <View className='items-center gap-2'>
                <PixelCircle profileString={draft} size={88}/>
                <Text className='text-textPrimary text-lg font-semibold'>{name}</Text>
            </View>
            <View className='w-full gap-2'>
                <View className='flex-row gap-2'>
                    <Button
                        title='New colour'
                        onPress={() => setDraft(withRandomColor(draft))}
                        size='sm'
                        variant='secondary'
                        className='flex-1'
                    />
                    <Button
                        title='New shape'
                        onPress={() => setDraft(withRandomShape(draft))}
                        size='sm'
                        variant='secondary'
                        className='flex-1'
                    />
                </View>
                <Button
                    title={hasChanges ? 'Save avatar' : 'Saved'}
                    size='sm'
                    fullWidth
                    loading={saving}
                    disabled={!hasChanges}
                    onPress={save}
                />
            </View>
        </View>
    )
}
