import { useState } from 'react'
import { View, Text } from 'react-native'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import ProfileIconCard from './ProfileIconCard'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { Card } from '@/components/primitives/Card'
import { withRandomColor, withRandomShape } from '@idlerpg/shared'

export default function ProfilePictureSettings() {
    const auth = useAuth()
    const savedProfileString = auth.user?.profileString ?? ''
    const [draft, setDraft] = useState(savedProfileString)
    const [saving, setSaving] = useState(false)

    const hasChanges = draft !== savedProfileString

    const save = async () => {
        setSaving(true)
        try {
            await auth.updateProfileString(draft)
            toast.success('Profile picture updated')
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    return (
        <Card className='gap-2 p-0' variant="none">
            <View className='gap-2'>
                <Card className='gap-3  p-3'>
                    <View className='flex-row items-center justify-between'>
                        <PixelCircle profileString={draft}/>
                        <View className='gap-2 flex-row'>
                            <Button
                                title='New colour'
                                onPress={() => setDraft(withRandomColor(draft))}
                                size='sm'
                                variant="secondary"
                            />
                            <Button
                                title='New shape'
                                onPress={() => setDraft(withRandomShape(draft))}
                                size='sm'
                                variant="secondary"
                            />
                            <Button
                                title='Save'
                                size='sm'
                                className='flex-1'
                                loading={saving}
                                onPress={save}
                            />
                        </View>
                    </View>
                </Card>
            </View>
        </Card>
    )
}
