import { Pressable, PressableProps, Text, View, ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";

// "none": no background, border, rounding, padding or pressed highlight; only your className applies
type Variant = "default" | "raised" | "outline" | "none";

type CardProps = ViewProps & {
    variant?: Variant;
    onPress?: PressableProps["onPress"]; 
    label?: string;
    className?: string;
};

const variantStyles: Record<Variant, string> = {
    default: "bg-surface border border-border",
    raised: "bg-surfaceRaised border border-border",
    outline: "bg-transparent border border-borderStrong",
    none: "",
};

export function Card({
    variant = "default",
    onPress,
    label,
    className = "",
    children,
    ...rest
}: CardProps) {
    const unstyled = variant === "none";
    // twMerge, not string concatenation: with both "p-4" and a caller's "p-3" in the list, Tailwind applies
    // whichever comes later in its generated styles (p-4), not the later class. Merging drops the default
    // the caller overrides, so className always wins (padding, rounding, background, border colour…).
    const base = unstyled ? className : twMerge(`rounded-md p-4 ${variantStyles[variant]}`, className);

    const content = (
        <>
            {label ? (
                <Text accessibilityRole="header" className="text-textPrimary text-base font-semibold">
                    {label}
                </Text>
            ) : null}
            {children}
        </>
    );

    if (onPress) {
        return (
            <Pressable
                accessibilityRole="button"
                onPress={onPress}
                className={unstyled ? base : twMerge("active:bg-surfaceRaised", base)}
                {...(rest as PressableProps)}
            >
                {content}
            </Pressable>
        );
    }

    return (
        <View className={base} {...rest}>
            {content}
        </View>
    );
}