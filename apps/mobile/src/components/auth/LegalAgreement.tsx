import { Text } from "react-native";
import { openSitePage, type SitePage } from "@/lib/siteLinks";
import { haptics } from "@/lib/haptics";

function SiteLink({ page, children }: { page: SitePage; children: string }) {
    return (
        <Text
            accessibilityRole="link"
            onPress={() => {
                haptics.tap();
                openSitePage(page);
            }}
            className="text-primary underline"
        >
            {children}
        </Text>
    );
}

export function LegalAgreement() {
    return (
        <Text className="text-center text-xs leading-5 text-textMuted">
            By signing up you agree to the <SiteLink page="terms">Terms of service</SiteLink> and{" "}
            <SiteLink page="rules">Game rules</SiteLink>, and confirm you&apos;ve read the{" "}
            <SiteLink page="privacy">Privacy policy</SiteLink>.
        </Text>
    );
}
