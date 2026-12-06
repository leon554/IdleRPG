import { Screen } from '@/components/primitives/Screen'
import { LoginCard } from '@/components/auth/LoginCard'

export default function login() {
    return (
       <Screen scroll className="justify-center items-center">
            <LoginCard/>
       </Screen>
    )
}