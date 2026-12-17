import { useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { AuthCard } from "./AuthCard";
import { AuthLink } from "./AuthLink";
import { EmailField } from "./AuthFields";
import { Button } from "../primitives/Button";
import { TextBox, TextBoxRef } from "../primitives/TextBox";
import { useAuth } from "@/providers/AuthProvider";
import { useSubmit } from "@/hooks/useSubmit";

export function LoginCard() {
    const params = useLocalSearchParams<{ email?: string }>();
    const [email, setEmail] = useState(params.email ?? "");
    const [password, setPassword] = useState("");
    const passwordRef = useRef<TextBoxRef>(null);

    const auth = useAuth()
    const { submitting, submit } = useSubmit(() => auth.login(email, password));

    return (
        <AuthCard title="Welcome back">
            <EmailField
                value={email}
                onChangeText={setEmail}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <TextBox
                ref={passwordRef}
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Your password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password"
                autoFocus={!!params.email}
                returnKeyType="done"
                onSubmitEditing={submit}
            />

            <Button
                title="Log in"
                fullWidth
                loading={submitting}
                disabled={email.trim() === "" || password === ""}
                onPress={submit}
            />

            <AuthLink
                prompt="Forgot your password?"
                label="Reset it"
                href={{ pathname: "/forgot-password", params: { email: email.trim() } }}
            />
            <AuthLink prompt="New here?" label="Create an account" href="/signup"/>
        </AuthCard>
    );
}
