import type { AdminBan } from "@idlerpg/shared";
import { formatDate } from "../../lib/format";
import { Button } from "../ui/Button";

type BanStatusProps = {
    ban: AdminBan;
    isPending: boolean;
    onLift: () => void;
};

function banTitle(ban: AdminBan) {
    if (!ban.active) return "Ban expired";
    return ban.bannedUntil ? "Banned" : "Banned permanently";
}

export function BanStatus({ ban, isPending, onLift }: BanStatusProps) {
    return (
        <div className="mb-3 flex flex-col gap-1 rounded border border-border bg-background p-3 text-sm">
            <span className={ban.active ? "font-semibold text-danger" : "font-semibold text-textMuted"}>{banTitle(ban)}</span>
            <span className="text-textSecondary">Reason: {ban.banReason ?? "—"}</span>
            <span className="text-textMuted">Since {formatDate(ban.bannedAt)}</span>
            {ban.bannedUntil && <span className="text-textMuted">Until {formatDate(ban.bannedUntil)}</span>}
            <Button variant="secondary" className="mt-2 self-start" disabled={isPending} onClick={onLift}>
                {ban.active ? "Lift ban" : "Clear ban record"}
            </Button>
        </div>
    );
}
