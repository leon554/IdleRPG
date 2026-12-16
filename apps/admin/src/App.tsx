import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
import { AuthProvider, useAuth } from "./lib/auth";
import { LoginPage } from "./pages/LoginPage";
import { UsersPage } from "./pages/UsersPage";
import { UserDetailPage } from "./pages/UserDetailPage";
import { Button } from "./components/ui";

function Shell() {
    const { user, loading, logOut } = useAuth();

    if (loading) return <div className="p-6 text-sm text-textMuted">Loading…</div>;
    if (!user) return <LoginPage />;

    return (
        <div className="min-h-full">
            <header className="border-b border-border bg-surface">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
                    <Link to="/" className="font-bold">IdleRPG Admin</Link>
                    <div className="flex items-center gap-3 text-sm text-textSecondary">
                        <span>{user.userName}</span>
                        <Button variant="secondary" onClick={logOut}>Log out</Button>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-7xl p-6">
                <Routes>
                    <Route path="/" element={<UsersPage />} />
                    <Route path="/users/:userId" element={<UserDetailPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </div>
    );
}

export function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Shell />
            </AuthProvider>
        </BrowserRouter>
    );
}
