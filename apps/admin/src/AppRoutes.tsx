import { Navigate, Route, Routes } from "react-router";
import { EconomyPage } from "./pages/EconomyPage";
import { EffectsPage } from "./pages/EffectsPage";
import { ItemMarketPage } from "./pages/ItemMarketPage";
import { PlayerDetailPage } from "./pages/PlayerDetailPage";
import { PlayersPage } from "./pages/PlayersPage";

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<PlayersPage />} />
            <Route path="/users/:userId" element={<PlayerDetailPage />} />
            <Route path="/economy" element={<EconomyPage />} />
            <Route path="/economy/items/:itemKind/:itemId/:rarityId" element={<ItemMarketPage />} />
            <Route path="/effects" element={<EffectsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
