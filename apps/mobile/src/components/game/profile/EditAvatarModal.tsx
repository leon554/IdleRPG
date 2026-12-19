import { useState } from 'react'
import { View } from 'react-native'
import { withRandomColor, withRandomShape } from '@idlerpg/shared'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Modal, ModalFooter } from '@/components/primitives/Modal'
import { Button } from '@/components/primitives/Button'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { toast } from '@/components/primitives/Toast'

type EditAvatarModalProps = {
    visible: boolean;
    onClose: () => void;
}

export default function EditAvatarModal({ visible, onClose }: EditAvatarModalProps) {
    return (
        <Modal visible={visible} onClose={onClose} title='Edit avatar'>
            <AvatarEditor onSaved={onClose}/>
        </Modal>
    )
}

function AvatarEditor({ onSaved }: { onSaved: () => void }) {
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
            onSaved()
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    return (
        <View className='items-center pt-4'>
            <PixelCircle profileString={draft} size={180}/>
            <ModalFooter>
                <View className='flex-row gap-2'>
                    <Button
                        title='New colour'
                        variant='secondary'
                        className='flex-1'
                        onPress={() => setDraft(withRandomColor(draft))}
                    />
                    <Button
                        title='New shape'
                        variant='secondary'
                        className='flex-1'
                        onPress={() => setDraft(withRandomShape(draft))}
                    />
                </View>
                <Button
                    title='Save avatar'
                    fullWidth
                    loading={saving}
                    disabled={!hasChanges}
                    onPress={save}
                />
            </ModalFooter>
        </View>
    )
}
