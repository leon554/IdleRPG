import { Text } from 'react-native'
import { useState } from 'react';
import { AuthCard } from './AuthCard';
import { AuthLink } from './AuthLink';
import { CodeField } from './AuthFields';
import { ResendButton } from './ResendButton';
import { Button } from '../primitives/Button';
import { toast } from '../primitives/Toast';
import { useAuth } from '@/providers/AuthProvider';
import { useSubmit } from '@/hooks/useSubmit';

export default function EmailVerificationCard() {
    const [emailCode, setEmailCode] = useState("");
    const auth = useAuth();

    const verify = useSubmit(async () => {
        if (emailCode.trim() === "") return;
        await auth.verifyEmail(emailCode.trim())
        toast.success("Email verified")
    });

    const resend = useSubmit(async () => {
        await auth.resendCode()
        toast.success("New code sent to your email")
    });

    const logOut = useSubmit(auth.logOut);

    return (
        <AuthCard
            title="Verify your email"
            subtitle={
                <>
                    Enter the code we sent to{auth.user?.email ? "\n" : " your email"}
                    {auth.user?.email && <Text className="font-semibold text-textPrimary">{auth.user.email}</Text>}
                </>
            }
        >
            <CodeField
                value={emailCode}
                onChangeText={setEmailCode}
                returnKeyType="done"
                onSubmitEditing={verify.submit}
            />

            <Button
                title="Verify email"
                fullWidth
                loading={verify.submitting}
                disabled={emailCode.trim() === ""}
                onPress={verify.submit}
            />

            <ResendButton availableAt={auth.resendAvailableAt} loading={resend.submitting} onPress={resend.submit} />

            <AuthLink prompt="Wrong account?" label="Log out" onPress={logOut.submit}/>
        </AuthCard>
    );
}
