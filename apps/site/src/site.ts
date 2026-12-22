export const SITE = {
    name: "Idlesmith",
    url: "https://idlesmith.app",
    tagline: "Gather, craft and trade in a pixel-art idle RPG that keeps working while you're away.",
    supportEmail: "support@idlesmith.app",
    discordUrl: "https://discord.gg/v5dVDVUMH",
    operator: "an independent developer based in Victoria, Australia",
    governingState: "Victoria",
    hostingRegion: "Sydney, Australia",
    effectiveDate: "22 December 2026",
    minimumAge: 13,
    appStoreUrl: null as string | null,
    playStoreUrl: null as string | null,
} as const;

export const NAV_LINKS = [
    { to: "/rules", label: "Rules" },
    { to: "/terms", label: "Terms" },
    { to: "/privacy", label: "Privacy" },
    { to: "/support", label: "Support" },
    { to: "/delete-account", label: "Delete account" },
] as const;
