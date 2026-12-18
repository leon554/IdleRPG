import { useState } from 'react'
import { Text, View } from 'react-native'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Button } from '../primitives/Button'
import { Card } from '../primitives/Card'
import { Modal, ModalFooter } from '../primitives/Modal'
import { TextBox } from '../primitives/TextBox'
import { toast } from '../primitives/Toast'

export default function DeleteAccountCard() {
    const auth = useAuth()
    const [open, setOpen] = useState(false)
    const [password, setPassword] = useState('')
    const [deleting, setDeleting] = useState(false)

    const close = () => {
        if (deleting) return
        setOpen(false)
        setPassword('')
    }

    const deleteAccount = async () => {
        setDeleting(true)
        try {
            await auth.deleteAccount(password)
            toast.success('Account deleted')
        } catch (error) {
            toast.error(errorMessage(error))
            setDeleting(false)
        }
    }

    return (
        <Card className='gap-4' variant='none'>
            <Button
                title="Delete account"
                onPress={() => setOpen(true)}
                size="md"
                fullWidth
                variant="danger"
            />

            <Modal visible={open} onClose={close} title='Delete account?' className='gap-3'>
                <Text className='text-textSecondary text-sm'>
                    This permanently deletes your account, inventory, gear, skill levels, quests and market orders. It can&apos;t be undone.
                </Text>
                <TextBox
                    label='Password'
                    value={password}
                    onChangeText={setPassword}
                    placeholder='Enter your password to confirm'
                    secureTextEntry
                    autoCapitalize='none'
                    autoComplete='current-password'
                    returnKeyType='done'
                    onSubmitEditing={password ? deleteAccount : undefined}
                />
                <ModalFooter>
                    <View className='flex-row gap-2'>
                        <Button
                            title='Cancel'
                            variant='secondary'
                            className='flex-1'
                            disabled={deleting}
                            onPress={close}
                        />
                        <Button
                            title='Delete forever'
                            variant='danger'
                            className='flex-1'
                            loading={deleting}
                            disabled={!password}
                            onPress={deleteAccount}
                        />
                    </View>
                </ModalFooter>
            </Modal>
        </Card>
    )
}
