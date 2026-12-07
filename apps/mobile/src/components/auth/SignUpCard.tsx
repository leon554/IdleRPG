import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { Button } from "../primitives/Button";
import { Card } from "../primitives/Card";
import { TextBox, TextBoxRef } from "../primitives/TextBox";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "../primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";
import { AuthLink } from "./AuthLink";
import { randomProfileString } from "@idlerpg/shared";
import ProfileIconCard from "../game/profile/ProfileIconCard";

export function SignupCard() {
    const [profileString, setProfileString] = useState(randomProfileString);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const emailRef = useRef<TextBoxRef>(null);
    const passwordRef = useRef<TextBoxRef>(null);
    const confirmRef = useRef<TextBoxRef>(null);

    const [submitting, setSubmitting] = useState(false);

    const authContext = useAuth()

    const passwordsMatch = confirmPassword.length === 0 || password === confirmPassword;
    const canSubmit = username.trim() !== "" && email.trim() !== "" && password !== "" && password === confirmPassword;

    const handleSignup = async () => {
        if (submitting) return;
        if (password !== confirmPassword) {
            toast.error("Passwords don't match.")
            return
        }
        setSubmitting(true)
        try {
            await authContext.signUp(username, email, password, profileString)
            toast.success("Account created. Check your email for a code.")
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSubmitting(false)
        }
    };

    return (
        <Card className="gap-4 p-6 w-[80%] ">
            <View className="gap-1 items-center">
                <Text className="text-2xl font-bold text-textPrimary">Create account</Text>
            </View>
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

            <TextBox
                ref={emailRef}
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <TextBox
                ref={passwordRef}
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
            />

            <TextBox
                ref={confirmRef}
                label="Confirm password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                returnKeyType="done"
                onSubmitEditing={handleSignup}
                error={passwordsMatch ? undefined : "Passwords don't match."}
            />

            <Button
                title="Sign up"
                fullWidth
                loading={submitting}
                disabled={!canSubmit}
                onPress={handleSignup}
            />

            <AuthLink prompt="Already have an account?" label="Log in" href="/login"/>
        </Card>
    );
}