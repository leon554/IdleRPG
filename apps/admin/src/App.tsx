import { BrowserRouter } from "react-router";
import { AppRoutes } from "./AppRoutes";
import { AppShell } from "./components/layout/AppShell";
import { AuthGate } from "./components/layout/AuthGate";
import { AuthProvider } from "./providers/AuthProvider";

export function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AuthGate>
                    <AppShell>
                        <AppRoutes />
                    </AppShell>
                </AuthGate>
            </AuthProvider>
        </BrowserRouter>
    );
}
