import { useState } from 'react'
import { View } from 'react-native'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import ProfileIconCard from './ProfileIconCard'
import { Card } from '@/components/primitives/Card'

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
        <Card className='gap-2 p-3'>
            <ProfileIconCard profileString={draft} onChange={setDraft} />
            {hasChanges && (
                <View className='flex-row gap-2'>
                    <Button
                        title='Reset'
                        variant="secondary"
                        size='sm'
                        className='flex-1'
                        disabled={saving}
                        onPress={() => setDraft(savedProfileString)}
                    />
                    <Button
                        title='Save'
                        size='sm'
                        className='flex-1'
                        loading={saving}
                        onPress={save}
                    />
                </View>
            )}
        </Card>
    )
}
