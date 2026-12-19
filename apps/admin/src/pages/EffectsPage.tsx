import { formatEffect, type AdminCreateGlobalEffectRequest, type GlobalEffect } from "@idlerpg/shared";
import { createGlobalEffect, deleteGlobalEffect } from "../api/globalEffects";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { useGlobalEffects } from "../hooks/useGlobalEffects";
import { skillLabel } from "../lib/globalEffects";
import { CreateEffectForm } from "../components/effects/CreateEffectForm";
import { GlobalEffectsTable } from "../components/effects/GlobalEffectsTable";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorText } from "../components/ui/ErrorText";
import { QueryBoundary } from "../components/ui/QueryBoundary";

export function EffectsPage() {
    const { data, error, setData } = useGlobalEffects();
    const createAction = useAsyncAction(createGlobalEffect);
    const deleteAction = useAsyncAction(deleteGlobalEffect);

    const create = async (request: AdminCreateGlobalEffectRequest) => {
        const updated = await createAction.run(request);
        if (updated) setData(updated);
        return updated !== undefined;
    };

    const remove = async (effect: GlobalEffect) => {
        if (!window.confirm(`Delete ${formatEffect(effect.effect)} for ${skillLabel(effect.categoryId)}? It stops applying straight away.`)) return;
        const updated = await deleteAction.run({ id: effect.id });
        if (updated) setData(updated);
    };

    return (
        <div className="flex flex-col gap-4">
            <Card title="New global effect">
                <CreateEffectForm isPending={createAction.isPending} onSubmit={create} />
                {createAction.error && (
                    <div className="mt-2">
                        <ErrorText>{createAction.error}</ErrorText>
                    </div>
                )}
            </Card>
            <QueryBoundary data={data} error={error}>
                {(effects) => (
                    <Card title="Global effects">
                        {effects.length === 0 ? (
                            <EmptyState>No active or upcoming effects.</EmptyState>
                        ) : (
                            <GlobalEffectsTable effects={effects} isPending={deleteAction.isPending} onDelete={remove} />
                        )}
                        {deleteAction.error && (
                            <div className="mt-2">
                                <ErrorText>{deleteAction.error}</ErrorText>
                            </div>
                        )}
                    </Card>
                )}
            </QueryBoundary>
        </div>
    );
}
