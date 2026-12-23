import type { AdminUserDetail } from "@idlerpg/shared";
import { ActiveTaskCard } from "./ActiveTaskCard";
import { BanCard } from "./BanCard";
import { GoldCard } from "./GoldCard";
import { InventoryCard } from "./InventoryCard";
import { LedgerCard } from "./LedgerCard";
import { ListingsCard } from "./ListingsCard";
import { ProfileCard } from "./ProfileCard";
import { StatusBadges } from "./StatusBadges";
import { TradesCard } from "./TradesCard";

type PlayerDetailProps = {
    detail: AdminUserDetail;
    onChange: (detail: AdminUserDetail) => void;
};

export function PlayerDetail({ detail, onChange }: PlayerDetailProps) {
    return (
        <>
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold">{detail.user.userName}</h1>
                <StatusBadges user={detail.user} />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <ProfileCard user={detail.user} />
                <GoldCard gold={detail.gold} maxSpace={detail.maxSpace} />
                <BanCard detail={detail} onChange={onChange} />
            </div>
            <ActiveTaskCard task={detail.activeTask} />
            <LedgerCard entries={detail.ledger} />
            <div className="grid gap-4 xl:grid-cols-2">
                <ListingsCard listings={detail.listings} />
                <TradesCard trades={detail.trades} />
            </div>
            <InventoryCard entries={detail.inventory} />
        </>
    );
}
