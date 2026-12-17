import { useState } from "react";

export function useNewPassword() {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");

    return {
        password,
        setPassword,
        confirm,
        setConfirm,
        matches: password === confirm,
        mismatch: confirm.length > 0 && password !== confirm,
        isComplete: password !== "" && password === confirm,
    };
}

export type NewPasswordState = ReturnType<typeof useNewPassword>;
