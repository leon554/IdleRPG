export function LoadingState({ label = "Loading…" }: { label?: string }) {
    return <p className="p-4 text-sm text-textMuted">{label}</p>;
}
