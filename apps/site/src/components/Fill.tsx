export function Fill({ value }: { value: string }) {
    if (!value.startsWith("[")) return <>{value}</>;
    return <mark className="rounded-sm bg-warning/20 px-1 text-warning">{value}</mark>;
}
