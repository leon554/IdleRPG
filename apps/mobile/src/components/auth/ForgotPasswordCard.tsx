import { useRef, useState } from "react";
import { Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AuthCard } from "./AuthCard";
import { AuthLink } from "./AuthLink";
import { CodeField, EmailField, NewPasswordFields } from "./AuthFields";
import { ResendButton } from "./ResendButton";
import { Button } from "../primitives/Button";
import type { TextBoxRef } from "../primitives/TextBox";
import { toast } from "../primitives/Toast";
import { useAuth } from "@/providers/AuthProvider";
import { useNewPassword } from "@/hooks/useNewPassword";
import { useSubmit } from "@/hooks/useSubmit";

type Step = "request-code" | "reset-password";

export function ForgotPasswordCard() {
    const params = useLocalSearchParams<{ email?: string }>();
    const [email, setEmail] = useState(params.email ?? "");
    const [step, setStep] = useState<Step>("request-code");
    const [resendAvailableAt, setResendAvailableAt] = useState(0);

    const handleCodeSent = (availableAt: number) => {
        setResendAvailableAt(availableAt);
        setStep("reset-password");
    };

    if (step === "request-code") {
        return <RequestCodeStep email={email} onChangeEmail={setEmail} onCodeSent={handleCodeSent} />;
    }

    return (
        <ResetPasswordStep
            email={email.trim()}
            resendAvailableAt={resendAvailableAt}
            onCodeResent={setResendAvailableAt}
            onUseDifferentEmail={() => setStep("request-code")}
        />
    );
}

type RequestCodeStepProps = {
    email: string;
    onChangeEmail: (email: string) => void;
    onCodeSent: (resendAvailableAt: number) => void;
};

function RequestCodeStep({ email, onChangeEmail, onCodeSent }: RequestCodeStepProps) {
    const auth = useAuth();
    const canSend = email.trim() !== "";

    const { submitting, submit } = useSubmit(async () => {
        if (!canSend) return;
        onCodeSent(await auth.requestPasswordReset(email.trim()));
    });

    return (
        <AuthCard title="Forgot password" subtitle="Enter your email and we'll send you a code to reset your password.">
            <EmailField value={email} onChangeText={onChangeEmail} returnKeyType="done" onSubmitEditing={submit} />

            <Button title="Send code" fullWidth loading={submitting} disabled={!canSend} onPress={submit} />

            <AuthLink prompt="Remembered it?" label="Log in" href={{ pathname: "/login", params: { email: email.trim() } }} />
        </AuthCard>
    );
}

type ResetPasswordStepProps = {
    email: string;
    resendAvailableAt: number;
    onCodeResent: (resendAvailableAt: number) => void;
    onUseDifferentEmail: () => void;
};

function ResetPasswordStep({ email, resendAvailableAt, onCodeResent, onUseDifferentEmail }: ResetPasswordStepProps) {
    const auth = useAuth();
    const [code, setCode] = useState("");
    const newPassword = useNewPassword();
    const passwordRef = useRef<TextBoxRef>(null);

    const canReset = code.trim() !== "" && newPassword.isComplete;

    const reset = useSubmit(async () => {
        if (!canReset) return;
        await auth.resetPassword(email, code.trim(), newPassword.password);
        toast.success("Password reset. Log in with your new password.");
        router.replace({ pathname: "/login", params: { email } });
    });

    const resend = useSubmit(async () => {
        onCodeResent(await auth.requestPasswordReset(email));
        toast.success("New code sent to your email");
    });

    return (
        <AuthCard
            title="Reset password"
            subtitle={<>Enter the code we sent to{"\n"}<Text className="font-semibold text-textPrimary">{email}</Text></>}
        >
            <CodeField
                value={code}
                onChangeText={setCode}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <NewPasswordFields ref={passwordRef} label="New password" state={newPassword} onSubmitEditing={reset.submit} />

            <Button title="Reset password" fullWidth loading={reset.submitting} disabled={!canReset} onPress={reset.submit} />

            <ResendButton availableAt={resendAvailableAt} loading={resend.submitting} onPress={resend.submit} />

            <AuthLink prompt="Wrong email?" label="Use a different email" onPress={onUseDifferentEmail} />
        </AuthCard>
    );
}
