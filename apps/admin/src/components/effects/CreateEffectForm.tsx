import { useState, type FormEvent } from "react";
import type { AdminCreateGlobalEffectRequest, EffectId, GlobalEffectDurationHours } from "@idlerpg/shared";
import {
    CATEGORY_OPTIONS, EFFECT_DURATION_OPTIONS, EFFECT_OPTIONS, maxPercentFor, parseCategoryId, parseEffectDuration, parseEffectId,
} from "../../lib/globalEffects";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { inputClass } from "../ui/classes";

const ALL_SKILLS = "";

type CreateEffectFormProps = {
    isPending: boolean;
    onSubmit: (request: AdminCreateGlobalEffectRequest) => Promise<boolean>;
};

export function CreateEffectForm({ isPending, onSubmit }: CreateEffectFormProps) {
    const [effectId, setEffectId] = useState<EffectId>(EFFECT_OPTIONS[0].value);
    const [percent, setPercent] = useState("10");
    const [categoryId, setCategoryId] = useState(ALL_SKILLS);
    const [startNow, setStartNow] = useState(true);
    const [startsAt, setStartsAt] = useState("");
    const [durationHours, setDurationHours] = useState<GlobalEffectDurationHours>(24);

    const maxPercent = maxPercentFor(effectId);
    const percentValue = Number(percent);
    const isPercentValid = Number.isInteger(percentValue) && percentValue >= 1 && percentValue <= maxPercent;
    const canSubmit = !isPending && isPercentValid && (startNow || startsAt !== "");

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const created = await onSubmit({
            effectId,
            percent: percentValue,
            categoryId: parseCategoryId(categoryId),
            startsAt: startNow ? null : new Date(startsAt).toISOString(),
            durationHours,
        });
        if (created) {
            setStartNow(true);
            setStartsAt("");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <FormField label="Effect">
                <select className={inputClass} value={effectId} onChange={(event) => setEffectId(parseEffectId(event.target.value))}>
                    {EFFECT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </FormField>
            <FormField label={`Strength (%, max ${maxPercent})`}>
                <input
                    className={inputClass}
                    type="number"
                    min={1}
                    max={maxPercent}
                    step={1}
                    value={percent}
                    onChange={(event) => setPercent(event.target.value)}
                    required
                />
            </FormField>
            <FormField label="Skill">
                <select className={inputClass} value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                    <option value={ALL_SKILLS}>All skills</option>
                    {CATEGORY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </FormField>
            <FormField label="Starts">
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 whitespace-nowrap">
                        <input type="checkbox" checked={startNow} onChange={(event) => setStartNow(event.target.checked)} />
                        Now
                    </label>
                    <input
                        className={inputClass}
                        type="datetime-local"
                        aria-label="Start time"
                        value={startsAt}
                        onChange={(event) => setStartsAt(event.target.value)}
                        disabled={startNow}
                        required={!startNow}
                    />
                </div>
            </FormField>
            <FormField label="Duration">
                <select
                    className={inputClass}
                    value={durationHours}
                    onChange={(event) => setDurationHours(parseEffectDuration(event.target.value))}
                >
                    {EFFECT_DURATION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </FormField>
            <div className="flex items-end">
                <Button type="submit" disabled={!canSubmit}>
                    Create effect
                </Button>
            </div>
        </form>
    );
}
