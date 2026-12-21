import { SITE } from "../site";

type PageMetaProps = {
    title?: string;
    description: string;
    path: string;
};

export function PageMeta({ title, description, path }: PageMetaProps) {
    const fullTitle = title ? `${title} · ${SITE.name}` : `${SITE.name} · Pixel-art idle RPG`;
    return (
        <>
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={`${SITE.url}${path}`} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={`${SITE.url}${path}`} />
            <meta property="og:image" content={`${SITE.url}/icon.png`} />
        </>
    );
}
