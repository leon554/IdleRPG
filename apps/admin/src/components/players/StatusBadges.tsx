import { isBanned, type AdminUserSummary } from "@idlerpg/shared";
import { Badge } from "../ui/Badge";

type StatusUser = Pick<AdminUserSummary, "role" | "emailVerifiedAt" | "bannedAt" | "bannedUntil">;

export function StatusBadges({ user }: { user: StatusUser }) {
    return (
        <span className="inline-flex gap-1">
            {user.role === "admin" && <Badge tone="primary">Admin</Badge>}
            {isBanned(user) && <Badge tone="danger">{user.bannedUntil ? "Banned" : "Banned permanently"}</Badge>}
            {!user.emailVerifiedAt && <Badge tone="warning">Unverified</Badge>}
        </span>
    );
}
