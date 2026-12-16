import { BAN_DURATION_HOURS, type BanDurationHours } from "@idlerpg/shared";

export type BanDuration = BanDurationHours | "permanent";

export const BAN_DURATION_LABELS: Record<BanDurationHours, string> = {
    24: "1 day",
    72: "3 days",
    168: "7 days",
    720: "30 days",
};

export const BAN_DURATION_OPTIONS: { value: BanDuration; label: string }[] = [
    ...BAN_DURATION_HOURS.map((hours) => ({ value: hours, label: BAN_DURATION_LABELS[hours] })),
    { value: "permanent", label: "Permanent" },
];

export const parseBanDuration = (raw: string): BanDuration =>
    BAN_DURATION_HOURS.find((hours) => String(hours) === raw) ?? "permanent";

export const describeBanDuration = (duration: BanDuration) =>
    duration === "permanent" ? "permanently" : `for ${BAN_DURATION_LABELS[duration]}`;
