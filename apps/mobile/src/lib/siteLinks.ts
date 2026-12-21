import * as Linking from "expo-linking";
import { toast } from "@/components/primitives/Toast";

export const SITE_URL = "https://idlesmith.app";

export const SITE_PAGES = {
    rules: "/rules",
    support: "/support",
    terms: "/terms",
    privacy: "/privacy",
} as const;

export type SitePage = keyof typeof SITE_PAGES;

export async function openSitePage(page: SitePage) {
    const url = `${SITE_URL}${SITE_PAGES[page]}`;
    try {
        await Linking.openURL(url);
    } catch {
        toast.error(`Couldn't open ${url}`);
    }
}
