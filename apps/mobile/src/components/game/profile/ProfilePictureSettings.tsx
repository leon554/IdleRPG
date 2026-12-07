import { useState } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import ProfileIconCard from './ProfileIconCard'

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
            toast.success('Avatar saved')
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    return (
        <ProfileIconCard
            profileString={draft}
            onChange={setDraft}
            labelInside
            footer={
                <Button
                    title={hasChanges ? 'Save avatar' : 'Saved'}
                    size='sm'
                    fullWidth
                    loading={saving}
                    disabled={!hasChanges}
                    onPress={save}
                />
            }
        />
    )
}
