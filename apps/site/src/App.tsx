import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Rules } from "./pages/Rules";
import { Terms } from "./pages/Terms";
import { Privacy } from "./pages/Privacy";
import { Support } from "./pages/Support";
import { DeleteAccount } from "./pages/DeleteAccount";
import { NotFound } from "./pages/NotFound";

export function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="rules" element={<Rules />} />
                <Route path="terms" element={<Terms />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="support" element={<Support />} />
                <Route path="delete-account" element={<DeleteAccount />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}
