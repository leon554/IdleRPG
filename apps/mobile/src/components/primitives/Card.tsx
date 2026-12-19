import { useMemo } from "react";
import { Pressable, PressableProps, Text, View, ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";
import { haptics } from "@/lib/haptics";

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
    const base = useMemo(() => (unstyled ? className : twMerge(`rounded-md p-4 ${variantStyles[variant]}`, className)), [unstyled, variant, className]);
    const pressedClass = variant === "raised" ? "active:bg-surfaceRaisedRaised" : "active:bg-surfaceRaised";
    const pressableClass = useMemo(() => (unstyled ? base : twMerge(pressedClass, base)), [unstyled, pressedClass, base]);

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
                className={pressableClass}
                {...(rest as PressableProps)}
                onPress={(event) => {
                    haptics.tap();
                    onPress(event);
                }}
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