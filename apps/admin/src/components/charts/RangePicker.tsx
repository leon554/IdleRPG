import { ECONOMY_RANGE_DAYS, type EconomyRangeDays } from "@idlerpg/shared";

type RangePickerProps = {
    value: EconomyRangeDays;
    onChange: (days: EconomyRangeDays) => void;
};

export function RangePicker({ value, onChange }: RangePickerProps) {
    return (
        <div role="radiogroup" aria-label="Date range" className="inline-flex rounded border border-border bg-background p-0.5">
            {ECONOMY_RANGE_DAYS.map((days) => {
                const selected = days === value;
                return (
                    <button
                        key={days}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(days)}
                        className={
                            selected
                                ? "rounded bg-surfaceRaised px-3 py-1 text-sm font-semibold text-textPrimary"
                                : "rounded px-3 py-1 text-sm text-textMuted hover:text-textSecondary"
                        }
                    >
                        {days} days
                    </button>
                );
            })}
        </div>
    );
}
