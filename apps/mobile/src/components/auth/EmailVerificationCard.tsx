import { View, Text } from 'react-native'
import { useEffect } from 'react'
import { useState } from 'react';
import { TextBox } from '../primitives/TextBox';
import { Card } from '../primitives/Card';
import { Button } from '../primitives/Button';
import { useAuth } from '@/providers/AuthProvider';
import { toast } from '../primitives/Toast';
import { errorMessage } from '@/lib/api-service-layer/errors';
import { AuthLink } from './AuthLink';

export default function EmailVerificationCard() {
    const [emailCode, setEmailCode] = useState("");

    const auth = useAuth();
    const [resendTime, setResendTime] = useState(() => Math.max(0, Math.ceil((auth.resendAvailableAt - Date.now()) / 1000)));

    useEffect(() => {
        const tick = () => {
            const remaining = Math.max(0, Math.ceil((auth.resendAvailableAt - Date.now()) / 1000));
            setResendTime(remaining);
            return remaining;
        };

        if (tick() === 0) return;

        const id = setInterval(() => {
            if (tick() === 0) clearInterval(id);
        }, 1000);

        return () => clearInterval(id);
    }, [auth.resendAvailableAt]);

    const [verifying, setVerifying] = useState(false);
    const [resending, setResending] = useState(false);

    const handleVerify = async () => {
        if (verifying || emailCode.trim() === "") return;
        setVerifying(true);
        try {
            await auth.verifyEmail(emailCode.trim())
            toast.success("Email verified")
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setVerifying(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        try {
            await auth.resendCode()
            toast.success("New code sent to your email")
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setResending(false);
        }
    };

    const handleLogOut = async () => {
        try {
            await auth.logOut()
        } catch (error) {
            toast.error(errorMessage(error))
        }
    };

    return (
        <Card className="gap-4 p-6 w-[80%]">
        <View className="gap-1 items-center">
            <Text className="text-2xl font-bold text-textPrimary">Verify your email</Text>
            <Text className="text-sm text-textSecondary text-center">
                Enter the code we sent to{auth.user?.email ? "\n" : " your email"}
                {auth.user?.email && <Text className="font-semibold text-textPrimary">{auth.user.email}</Text>}
            </Text>
        </View>

        <TextBox
            label="Code"
            value={emailCode}
            onChangeText={setEmailCode}
            placeholder="123456"
            keyboardType="number-pad"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            returnKeyType="done"
            onSubmitEditing={handleVerify}
        />

        <Button
            title="Verify email"
            fullWidth
            loading={verifying}
            disabled={emailCode.trim() === ""}
            onPress={handleVerify}
        />

        <Button
            title={resendTime > 0 ? `Resend code (${resendTime}s)` : "Resend code"}
            variant="secondary"
            fullWidth
            loading={resending}
            disabled={resendTime > 0}
            onPress={handleResend}
        />

        <AuthLink prompt="Wrong account?" label="Log out" onPress={handleLogOut}/>
        </Card>
    );
    
}