import { useRef, useState } from "react";
import { AuthCard } from "./AuthCard";
import { AuthLink } from "./AuthLink";
import { LegalAgreement } from "./LegalAgreement";
import { EmailField, NewPasswordFields } from "./AuthFields";
import { Button } from "../primitives/Button";
import { TextBox, TextBoxRef } from "../primitives/TextBox";
import { toast } from "../primitives/Toast";
import { useAuth } from "@/providers/AuthProvider";
import { useNewPassword } from "@/hooks/useNewPassword";
import { useSubmit } from "@/hooks/useSubmit";
import { randomProfileString } from "@idlerpg/shared";
import ProfileIconCard from "../game/profile/ProfileIconCard";

export function SignupCard() {
    const [profileString, setProfileString] = useState(randomProfileString);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [agreed, setAgreed] = useState(false);
    const newPassword = useNewPassword();

    const emailRef = useRef<TextBoxRef>(null);
    const passwordRef = useRef<TextBoxRef>(null);

    const authContext = useAuth()

    const canSubmit = username.trim() !== "" && email.trim() !== "" && newPassword.isComplete && agreed;

    const { submitting, submit } = useSubmit(async () => {
        if (!agreed) {
            toast.error("Agree to the terms to create an account.")
            return
        }
        if (!newPassword.matches) {
            toast.error("Passwords don't match.")
            return
        }
        await authContext.signUp(username, email, newPassword.password, profileString)
        toast.success("Account created. Check your email for a code.")
    });

    return (
        <AuthCard title="Create account">
            <ProfileIconCard profileString={profileString} onChange={setProfileString}/>
            <TextBox
                label="Username"
                value={username}
                onChangeText={setUsername}
                placeholder="Choose a username"
                autoCapitalize="none"
                autoComplete="username-new"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
            />

            <EmailField
                ref={emailRef}
                value={email}
                onChangeText={setEmail}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <NewPasswordFields ref={passwordRef} state={newPassword} onSubmitEditing={submit} />

            <LegalAgreement agreed={agreed} onChange={setAgreed} />

            <Button
                title="Sign up"
                fullWidth
                loading={submitting}
                disabled={!canSubmit}
                onPress={submit}
            />

            <AuthLink prompt="Already have an account?" label="Log in" href="/login"/>
        </AuthCard>
    );
}
