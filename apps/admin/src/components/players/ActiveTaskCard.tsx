import type { AdminActiveTask } from "@idlerpg/shared";
import { formatDate, formatNumber } from "../../lib/format";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { DetailList } from "../ui/DetailList";
import { EmptyState } from "../ui/EmptyState";

function formatProgress({ completedCount, craftCount }: AdminActiveTask) {
    if (craftCount === null) return `${formatNumber(completedCount)} cycles completed`;
    return `${formatNumber(completedCount)} / ${formatNumber(craftCount)} crafted`;
}

export function ActiveTaskCard({ task }: { task: AdminActiveTask | null }) {
    return (
        <Card title="Active task" actions={task && <Badge tone="primary">{task.type}</Badge>}>
            {task ? (
                <DetailList
                    items={[
                        { label: "Task", value: task.name },
                        { label: "Category", value: task.categoryName },
                        { label: "Progress", value: formatProgress(task) },
                        { label: "Started", value: formatDate(task.startedAt) },
                        { label: "Last claimed", value: formatDate(task.lastClaimedAt) },
                    ]}
                />
            ) : (
                <EmptyState>No active task.</EmptyState>
            )}
        </Card>
    );
}
