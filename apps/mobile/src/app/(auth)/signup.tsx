import { Screen } from '@/components/primitives/Screen'
import { SignupCard } from '@/components/auth/SignUpCard'

export default function singup() {
    return (
        <Screen scroll className="justify-center items-center">
            <SignupCard/>
        </Screen>
    )
}