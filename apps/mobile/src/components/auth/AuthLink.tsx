import { Pressable, Text } from "react-native";
import { router, type Href } from "expo-router";
import { haptics } from "@/lib/haptics";

type AuthLinkProps = {
    prompt: string;
    label: string;
    href?: Href;
    onPress?: () => void;
};

export function AuthLink({ prompt, label, href, onPress }: AuthLinkProps) {
    const handlePress = () => {
        haptics.tap();
        if (onPress) onPress();
        else if (href) router.replace(href);
    };

    return (
        <Pressable onPress={handlePress} hitSlop={8} accessibilityRole="link" className="active:opacity-60">
            <Text className="text-center text-textMuted">
                {prompt} <Text className="text-primary font-semibold underline">{label}</Text>
            </Text>
        </Pressable>
    );
}
