import { forwardRef, useRef } from "react";
import { TextBox, type TextBoxProps, type TextBoxRef } from "../primitives/TextBox";
import type { NewPasswordState } from "@/hooks/useNewPassword";

export const EmailField = forwardRef<TextBoxRef, TextBoxProps>(function EmailField(props, ref) {
    return (
        <TextBox
            ref={ref}
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            {...props}
        />
    );
});

export const CodeField = forwardRef<TextBoxRef, TextBoxProps>(function CodeField(props, ref) {
    return (
        <TextBox
            ref={ref}
            label="Code"
            placeholder="123456"
            keyboardType="number-pad"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            {...props}
        />
    );
});

type NewPasswordFieldsProps = {
    state: NewPasswordState;
    label?: string;
    onSubmitEditing: () => void;
};

export const NewPasswordFields = forwardRef<TextBoxRef, NewPasswordFieldsProps>(function NewPasswordFields(
    { state, label = "Password", onSubmitEditing },
    ref,
) {
    const confirmRef = useRef<TextBoxRef>(null);

    return (
        <>
            <TextBox
                ref={ref}
                label={label}
                value={state.password}
                onChangeText={state.setPassword}
                placeholder="Create a password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
            />

            <TextBox
                ref={confirmRef}
                label={`Confirm ${label.toLowerCase()}`}
                value={state.confirm}
                onChangeText={state.setConfirm}
                placeholder="Re-enter your password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                returnKeyType="done"
                onSubmitEditing={onSubmitEditing}
                error={state.mismatch ? "Passwords don't match." : undefined}
            />
        </>
    );
});
