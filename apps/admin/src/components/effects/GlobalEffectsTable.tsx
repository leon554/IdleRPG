import { formatEffect, type GlobalEffect } from "@idlerpg/shared";
import { formatDate } from "../../lib/format";
import { isEffectActive, skillLabel } from "../../lib/globalEffects";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { DataTable } from "../ui/DataTable";
import { tableCell } from "../ui/classes";

type GlobalEffectsTableProps = {
    effects: GlobalEffect[];
    isPending: boolean;
    onDelete: (effect: GlobalEffect) => void;
};

export function GlobalEffectsTable({ effects, isPending, onDelete }: GlobalEffectsTableProps) {
    return (
        <DataTable head={["Effect", "Skill", "Status", "Starts", "Ends", ""]}>
            {effects.map((effect) => {
                const active = isEffectActive(effect);
                return (
                    <tr key={effect.id}>
                        <td className={`${tableCell} font-medium text-textPrimary`}>{formatEffect(effect.effect)}</td>
                        <td className={tableCell}>{skillLabel(effect.categoryId)}</td>
                        <td className={tableCell}>
                            <Badge tone={active ? "success" : "neutral"}>{active ? "Active" : "Upcoming"}</Badge>
                        </td>
                        <td className={tableCell}>{formatDate(effect.startsAt)}</td>
                        <td className={tableCell}>{formatDate(effect.expiresAt)}</td>
                        <td className={`${tableCell} text-right`}>
                            <Button variant="danger" disabled={isPending} onClick={() => onDelete(effect)}>
                                Delete
                            </Button>
                        </td>
                    </tr>
                );
            })}
        </DataTable>
    );
}
