import { useState, type FormEvent } from "react";
import { BAN_DURATION_OPTIONS, parseBanDuration, type BanDuration } from "../../lib/banDuration";
import { Button } from "../ui/Button";
import { inputClass } from "../ui/classes";

const REASON_MIN_LENGTH = 3;
const REASON_MAX_LENGTH = 500;

type BanFormProps = {
    isPending: boolean;
    onSubmit: (reason: string, duration: BanDuration) => Promise<boolean>;
};

export function BanForm({ isPending, onSubmit }: BanFormProps) {
    const [reason, setReason] = useState("");
    const [duration, setDuration] = useState<BanDuration>(24);
    const trimmedReason = reason.trim();

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const banned = await onSubmit(trimmedReason, duration);
        if (banned) setReason("");
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <textarea
                className={`${inputClass} min-h-20`}
                placeholder="Reason (shown to the player)"
                aria-label="Ban reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                minLength={REASON_MIN_LENGTH}
                maxLength={REASON_MAX_LENGTH}
                required
            />
            <div className="flex gap-2">
                <select
                    className={inputClass}
                    aria-label="Ban duration"
                    value={duration}
                    onChange={(event) => setDuration(parseBanDuration(event.target.value))}
                >
                    {BAN_DURATION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <Button type="submit" variant="danger" disabled={isPending || trimmedReason.length < REASON_MIN_LENGTH}>
                    Ban
                </Button>
            </div>
        </form>
    );
}
