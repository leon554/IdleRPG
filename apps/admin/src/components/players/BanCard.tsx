import type { AdminUserDetail } from "@idlerpg/shared";
import { banPlayer, unbanPlayer } from "../../api/players";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { describeBanDuration, type BanDuration } from "../../lib/banDuration";
import { Card } from "../ui/Card";
import { ErrorText } from "../ui/ErrorText";
import { BanForm } from "./BanForm";
import { BanStatus } from "./BanStatus";

type BanCardProps = {
    detail: AdminUserDetail;
    onChange: (detail: AdminUserDetail) => void;
};

export function BanCard({ detail, onChange }: BanCardProps) {
    const { user, ban } = detail;
    const banAction = useAsyncAction(banPlayer);
    const unbanAction = useAsyncAction(unbanPlayer);
    const isPending = banAction.isPending || unbanAction.isPending;
    const error = banAction.error ?? unbanAction.error;

    if (user.role === "admin") {
        return (
            <Card title="Ban">
                <p className="text-sm text-textMuted">Admins can't be banned.</p>
            </Card>
        );
    }

    const submitBan = async (reason: string, duration: BanDuration) => {
        if (!window.confirm(`Ban ${user.userName} ${describeBanDuration(duration)}?`)) return false;
        const updated = await banAction.run({ userId: user.id, reason, durationHours: duration === "permanent" ? null : duration });
        if (updated) onChange(updated);
        return updated !== undefined;
    };

    const liftBan = async () => {
        if (!window.confirm(`Lift ${user.userName}'s ban?`)) return;
        const updated = await unbanAction.run({ userId: user.id });
        if (updated) onChange(updated);
    };

    return (
        <Card title="Ban">
            {ban && <BanStatus ban={ban} isPending={isPending} onLift={liftBan} />}
            {!ban?.active && <BanForm isPending={isPending} onSubmit={submitBan} />}
            {error && (
                <div className="mt-2">
                    <ErrorText>{error}</ErrorText>
                </div>
            )}
        </Card>
    );
}
