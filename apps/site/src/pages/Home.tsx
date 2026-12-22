import { ButtonLink } from "../components/ButtonLink";
import { PageMeta } from "../components/PageMeta";
import { StoreBadges } from "../components/StoreBadges";
import { SITE } from "../site";

const SPRITES = ["iron", "pine_log", "spider_silk", "bear_hide", "ruby", "magmite_bar"];

export function Home() {
    return (
        <section className="flex flex-col items-center py-6 text-center sm:py-12">
            <PageMeta description={SITE.tagline} path="/" />
            <img src="/icon.png" alt="Idlesmith icon" width={128} height={128} className="pixelated rounded-2xl border border-border" />
            <h1 className="mt-6 font-mono text-4xl font-bold text-textPrimary sm:text-5xl">{SITE.name}</h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-textSecondary">{SITE.tagline}</p>

            <div className="mt-6 flex gap-2" aria-hidden="true">
                {SPRITES.map((sprite) => (
                    <div key={sprite} className="rounded-md border border-border bg-surface p-1.5">
                        <img src={`/sprites/${sprite}.png`} alt="" width={32} height={32} className="pixelated" />
                    </div>
                ))}
            </div>

            <div className="mt-8">
                <StoreBadges />
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <a
                    href={SITE.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 font-mono text-sm font-bold text-onPrimary transition-colors hover:bg-primary/80"
                >
                    Join our Discord
                </a>
                <ButtonLink to="/rules" variant="secondary">Game rules</ButtonLink>
                <ButtonLink to="/support" variant="secondary">Support</ButtonLink>
            </div>
        </section>
    );
}
