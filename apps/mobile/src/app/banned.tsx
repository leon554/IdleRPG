import { useState } from 'react'
import { Text, View } from 'react-native'
import { Screen } from '@/components/primitives/Screen'
import { Card } from '@/components/primitives/Card'
import { Button } from '@/components/primitives/Button'
import { toast } from '@/components/primitives/Toast'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'

export default function Banned() {
    const auth = useAuth()
    const [checking, setChecking] = useState(false)
    const bannedUntil = auth.user?.bannedUntil ? new Date(auth.user.bannedUntil) : null

    const checkAgain = async () => {
        setChecking(true)
        try {
            await auth.reloadUser()
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setChecking(false)
        }
    }

    const logOut = async () => {
        try {
            await auth.logOut()
        } catch (error) {
            toast.error(errorMessage(error))
        }
    }

    return (
        <Screen scroll className="justify-center items-center">
            <Card className="gap-4 p-6 w-[80%]">
                <View className="gap-1 items-center">
                    <Text className="text-2xl font-bold text-textPrimary">Account banned</Text>
                    <Text className="text-sm text-textSecondary text-center">
                        {bannedUntil ? `Your ban ends ${bannedUntil.toLocaleString()}.` : "This ban is permanent."}
                    </Text>
                </View>
                {auth.user?.banReason && (
                    <View className="gap-1">
                        <Text className="text-xs text-textMuted">Reason</Text>
                        <Text className="text-sm text-textPrimary">{auth.user.banReason}</Text>
                    </View>
                )}
                {bannedUntil && <Button title="Check again" variant="secondary" fullWidth loading={checking} disabled={checking} onPress={checkAgain} />}
                <Button title="Log out" onPress={logOut} fullWidth />
            </Card>
        </Screen>
    )
}
