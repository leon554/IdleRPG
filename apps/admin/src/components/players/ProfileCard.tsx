import type { AdminUserDetail } from "@idlerpg/shared";
import { formatDate, formatNumber } from "../../lib/format";
import { Card } from "../ui/Card";
import { DetailList } from "../ui/DetailList";

export function ProfileCard({ user }: { user: AdminUserDetail["user"] }) {
    return (
        <Card title="Profile">
            <DetailList
                items={[
                    { label: "Email", value: user.email },
                    { label: "Role", value: user.role },
                    { label: "Verified", value: formatDate(user.emailVerifiedAt) },
                    { label: "Created", value: formatDate(user.createdAt) },
                    { label: "Last login", value: formatDate(user.lastLoggedIn) },
                    { label: "Total XP", value: formatNumber(user.totalXp) },
                    { label: "User ID", value: <span className="font-mono text-xs">{user.id}</span> },
                ]}
            />
        </Card>
    );
}
