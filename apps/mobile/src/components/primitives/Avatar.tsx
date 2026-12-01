import { Text, View } from "react-native";

type Size = "sm" | "md";

const containerStyles: Record<Size, string> = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
};

const textStyles: Record<Size, string> = {
    sm: "text-sm",
    md: "text-xl",
};

export function Avatar({ name, size = "md" }: { name: string; size?: Size }) {
    return (
        <View className={`items-center justify-center rounded-full bg-primary ${containerStyles[size]}`}>
            <Text className={`font-bold text-onPrimary ${textStyles[size]}`}>{name.charAt(0).toUpperCase()}</Text>
        </View>
    );
}
