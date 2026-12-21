import { SITE } from "../site";

type Store = { label: string; sublabel: string; url: string | null };

const STORES: Store[] = [
    { label: "App Store", sublabel: "iPhone", url: SITE.appStoreUrl },
    { label: "Google Play", sublabel: "Android", url: SITE.playStoreUrl },
];

function Badge({ label, sublabel, url }: Store) {
    const content = (
        <>
            <span className="text-xs text-textMuted">{url ? `Download for ${sublabel}` : "Coming soon"}</span>
            <span className="font-mono text-base font-bold text-textPrimary">{label}</span>
        </>
    );
    const base = "flex min-w-40 flex-col items-start rounded-md border px-4 py-2.5";

    if (!url) {
        return <div className={`${base} border-border bg-surface opacity-70`} aria-label={`${label}: coming soon`}>{content}</div>;
    }
    return (
        <a href={url} className={`${base} border-borderStrong bg-surfaceRaised transition-colors hover:bg-border`}>
            {content}
        </a>
    );
}

export function StoreBadges() {
    return (
        <div className="flex flex-wrap justify-center gap-3">
            {STORES.map((store) => <Badge key={store.label} {...store} />)}
        </div>
    );
}
