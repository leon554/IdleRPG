import type { ReactNode } from "react";
import { SITE } from "../site";
import { Card } from "./Card";
import { Fill } from "./Fill";
import { PageMeta } from "./PageMeta";

type LegalPageProps = {
    title: string;
    description: string;
    path: string;
    intro?: ReactNode;
    showEffectiveDate?: boolean;
    children: ReactNode;
};

export function LegalPage({ title, description, path, intro, showEffectiveDate = true, children }: LegalPageProps) {
    return (
        <article>
            <PageMeta title={title} description={description} path={path} />
            <header className="mb-6">
                <h1 className="font-mono text-2xl font-bold text-textPrimary sm:text-3xl">{title}</h1>
                {showEffectiveDate && (
                    <p className="mt-2 text-sm text-textMuted">
                        Effective <Fill value={SITE.effectiveDate} />
                    </p>
                )}
                {intro && <div className="mt-4 leading-relaxed text-textSecondary">{intro}</div>}
            </header>
            <Card className="prose-legal">{children}</Card>
        </article>
    );
}
