import { useParams } from "react-router";
import { usePlayerDetail } from "../hooks/usePlayerDetail";
import { PlayerDetail } from "../components/players/PlayerDetail";
import { BackLink } from "../components/ui/BackLink";
import { QueryBoundary } from "../components/ui/QueryBoundary";

export function PlayerDetailPage() {
    const { userId = "" } = useParams();
    const { data, error, setData } = usePlayerDetail(userId);

    return (
        <div className="flex flex-col gap-4">
            <BackLink to="/" label="All players" />
            <QueryBoundary data={data} error={error}>
                {(detail) => <PlayerDetail detail={detail} onChange={setData} />}
            </QueryBoundary>
        </div>
    );
}
