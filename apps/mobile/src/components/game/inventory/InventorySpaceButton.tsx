import { useState } from 'react'
import { Text, View } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { INVENTORY_SPACE_STEP, SLOT_PRICE, slotPrice } from '@idlerpg/shared'
import { IconButton } from '@/components/primitives/IconButton'
import { Modal, ModalFooter } from '@/components/primitives/Modal'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import { Gold } from '@/components/game/Gold'
import { useStore } from '@/lib/store'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { increaseInventorySpace, inventoryStore } from '@/stores/inventory'
import { colors } from '@/theme'

function Arrow() {
    return <Feather name='arrow-right' size={16} color={colors.textMuted} />
}

export function InventorySpaceButton({ size = 14 }: { size?: number }) {
    const [open, setOpen] = useState(false)
    const maxSpace = useStore(inventoryStore, (s) => s.inventory?.maxSpace ?? null)
    const upgrading = useStore(inventoryStore, (s) => s.upgrading)

    const buy = async () => {
        try {
            await increaseInventorySpace()
            toast.success(`Added ${INVENTORY_SPACE_STEP} inventory slots`)
        } catch (error) {
            toast.error(errorMessage(error))
        }
    }

    return (
        <>
            <IconButton icon='plus-circle' size={size} onPress={() => setOpen(true)} accessibilityLabel='Increase inventory space' />
            <Modal visible={open} onClose={() => setOpen(false)} title='Inventory space' className='gap-1'>
                {maxSpace == SLOT_PRICE.maxSlots ? 
                    <Text className='text-textSecondary text-xs'>
                       Inventory is at max capacity...
                    </Text>
                : 
                <>
                    <Text className='text-textSecondary text-xs'>
                        Buy {INVENTORY_SPACE_STEP} extra inventory slots for the following price
                    </Text>
                    <View className='gap-3 mt-3'>
                        {maxSpace !== null ? (
                            <View className='bg-surfaceRaised p-2 rounded-md border border-border flex-row justify-center gap-3 items-center'>
                                <Text className='text-textSecondary'>{maxSpace}</Text>
                                <Arrow />
                                <Gold
                                    amount={slotPrice(maxSpace + INVENTORY_SPACE_STEP)}
                                    className='text-lg font-medium text-textSecondary'
                                    iconSize={18}
                                />
                                <Arrow />
                                <Text className='text-textSecondary'>{maxSpace + INVENTORY_SPACE_STEP}</Text>
                            </View>
                        ) : (
                            <Text className='text-textSecondary text-xs'>Inventory not loaded yet.</Text>
                        )}
                        <ModalFooter>
                            <Button
                                title='Buy'
                                fullWidth
                                onPress={buy}
                                loading={upgrading}
                                disabled={maxSpace === null}
                            />
                        </ModalFooter>
                    </View>
                </>
                }
            </Modal>
        </>
    )
}
