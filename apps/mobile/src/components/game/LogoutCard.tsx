import { toast } from '../primitives/Toast'
import { useAuth } from '@/providers/AuthProvider'
import { errorMessage } from '@/lib/api-service-layer/errors'
import { Button } from '../primitives/Button'

export default function LogoutCard() {
    const auth = useAuth()
    const logOut = async () => {
        try {
            await auth.logOut()
            toast.success("Logged out")
        } catch (error) {
            toast.error(errorMessage(error))
        }
    }

    return (
        <Button
            title="Log out"
            onPress={logOut}
            size="sm"
            variant="secondary"
            className='flex-1'
        />
    )
}