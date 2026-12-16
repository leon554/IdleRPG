import { useNavigate } from "react-router";
import type { AdminUserSummary } from "@idlerpg/shared";
import { formatDate } from "../../lib/format";
import { DataTable } from "../ui/DataTable";
import { tableCell } from "../ui/classes";
import { StatusBadges } from "./StatusBadges";

const HEAD = ["Username", "Email", "Status", "Created", "Last login"];

export function PlayersTable({ players }: { players: AdminUserSummary[] }) {
    const navigate = useNavigate();

    return (
        <DataTable head={HEAD}>
            {players.map((player) => (
                <tr key={player.id} className="cursor-pointer hover:bg-surfaceRaised" onClick={() => navigate(`/users/${player.id}`)}>
                    <td className={`${tableCell} font-medium text-textPrimary`}>{player.userName}</td>
                    <td className={`${tableCell} text-textSecondary`}>{player.email}</td>
                    <td className={tableCell}>
                        <StatusBadges user={player} />
                    </td>
                    <td className={`${tableCell} text-textMuted`}>{formatDate(player.createdAt)}</td>
                    <td className={`${tableCell} text-textMuted`}>{formatDate(player.lastLoggedIn)}</td>
                </tr>
            ))}
        </DataTable>
    );
}
