import { useState, type FormEvent } from "react";
import { useAuth } from "../lib/auth";
import { errorMessage } from "../lib/api";
import { Button, Card, ErrorText, inputClass } from "../components/ui";

export function LoginPage() {
    const { logIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            await logIn(email.trim(), password);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-full items-center justify-center p-6">
            <Card className="w-full max-w-sm">
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div>
                        <h1 className="text-xl font-bold">IdleRPG Admin</h1>
                        <p className="text-sm text-textMuted">Log in with an admin account.</p>
                    </div>
                    <label className="flex flex-col gap-1 text-sm text-textSecondary">
                        Email
                        <input className={inputClass} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </label>
                    <label className="flex flex-col gap-1 text-sm text-textSecondary">
                        Password
                        <input className={inputClass} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </label>
                    {error && <ErrorText>{error}</ErrorText>}
                    <Button type="submit" disabled={submitting}>{submitting ? "Logging in…" : "Log in"}</Button>
                </form>
            </Card>
        </div>
    );
}
