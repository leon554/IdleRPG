import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import { AVATAR_CHANGE_PRICE, withRandomColor, withRandomShape } from '@idlerpg/shared'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { useStore } from '@/lib/store'
import { inventoryStore, loadInventory, selectGold } from '@/stores/inventory'
import { GameDataUtil } from '@/util/game-data-util'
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
    const gold = useStore(inventoryStore, selectGold)
    const inventoryReady = useStore(inventoryStore, (s) => s.status === 'ready')

    useEffect(() => {
        if (!inventoryReady) loadInventory().catch(() => {})
    }, [inventoryReady])

    const hasChanges = draft !== savedProfileString
    const canAfford = gold >= AVATAR_CHANGE_PRICE
    const price = GameDataUtil.formatCompactNumber(AVATAR_CHANGE_PRICE)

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
                    title={`Save · ${price} gold`}
                    fullWidth
                    loading={saving}
                    disabled={!hasChanges || !canAfford}
                    onPress={save}
                />
                {inventoryReady && !canAfford && (
                    <Text className='text-textMuted text-xs text-center'>
                        Not enough gold. You need {price} to change your avatar.
                    </Text>
                )}
            </ModalFooter>
        </View>
    )
}
