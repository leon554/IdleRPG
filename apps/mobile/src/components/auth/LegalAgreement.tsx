import { Pressable, Text, View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { openSitePage, type SitePage } from "@/lib/siteLinks";
import { haptics } from "@/lib/haptics";
import { colors } from "@/theme";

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

export function LegalAgreement({ agreed, onChange }: { agreed: boolean; onChange: (agreed: boolean) => void }) {
    return (
        <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreed }}
            accessibilityLabel="I agree to the Terms of service and Game rules, and have read the Privacy policy."
            hitSlop={6}
            onPress={() => {
                haptics.selection();
                onChange(!agreed);
            }}
            className="flex-row items-start gap-2.5"
        >
            <View
                className={`mt-0.5 h-5 w-5 items-center justify-center rounded border ${agreed ? "border-primary bg-primary" : "border-borderStrong bg-surface"}`}
            >
                {agreed && <MaterialCommunityIcons name="check" size={14} color={colors.background} />}
            </View>
            <Text className="flex-1 text-xs leading-5 text-textMuted">
                I agree to the <SiteLink page="terms">Terms of service</SiteLink> and{" "}
                <SiteLink page="rules">Game rules</SiteLink>, and I&apos;ve read the{" "}
                <SiteLink page="privacy">Privacy policy</SiteLink>.
            </Text>
        </Pressable>
    );
}
