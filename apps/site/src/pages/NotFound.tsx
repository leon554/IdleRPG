import { ButtonLink } from "../components/ButtonLink";
import { PageMeta } from "../components/PageMeta";

export function NotFound() {
    return (
        <section className="flex flex-col items-center py-12 text-center">
            <PageMeta title="Page not found" path="/404" description="This page doesn't exist." />
            <img src="/sprites/magmite_bar.png" alt="" width={64} height={64} className="pixelated" />
            <h1 className="mt-6 font-mono text-3xl font-bold text-textPrimary">Page not found</h1>
            <p className="mt-3 text-textSecondary">This page doesn't exist, or it's been moved.</p>
            <div className="mt-6">
                <ButtonLink to="/">Back to home</ButtonLink>
            </div>
        </section>
    );
}
