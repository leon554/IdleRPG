import { useState, type FormEvent } from "react";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ErrorText } from "../components/ui/ErrorText";
import { FormField } from "../components/ui/FormField";
import { inputClass } from "../components/ui/classes";

export function LoginPage() {
    const { logIn } = useAuth();
    const { run, isPending, error } = useAsyncAction(logIn);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        void run(email.trim(), password);
    };

    return (
        <div className="flex min-h-full items-center justify-center p-6">
            <Card className="w-full max-w-sm">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                        <h1 className="text-xl font-bold">Idlesmith Admin</h1>
                        <p className="text-sm text-textMuted">Log in with an admin account.</p>
                    </div>
                    <FormField label="Email">
                        <input
                            className={inputClass}
                            type="email"
                            autoComplete="username"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </FormField>
                    <FormField label="Password">
                        <input
                            className={inputClass}
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                        />
                    </FormField>
                    {error && <ErrorText>{error}</ErrorText>}
                    <Button type="submit" disabled={isPending}>
                        {isPending ? "Logging in…" : "Log in"}
                    </Button>
                </form>
            </Card>
        </div>
    );
}
