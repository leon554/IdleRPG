import { ActivityIndicator, Pressable, PressableProps, Text, View } from "react-native";
import { twMerge } from "tailwind-merge";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type ButtonProps = Omit<PressableProps, "children"> & {
    title: string;
    variant?: Variant;
    size?: Size;
    loading?: boolean;
    fullWidth?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    className?: string;
    textClassName?: string;
};

const containerStyles: Record<Variant, string> = {
    primary: "bg-primary active:bg-primary/80",
    secondary: "bg-surfaceRaised border border-border active:bg-border",
    outline: "bg-transparent border border-borderStrong active:bg-surfaceRaised",
    ghost: "bg-transparent active:bg-surfaceRaised",
    danger: "bg-danger active:bg-danger/80",
};

const textStyles: Record<Variant, string> = {
    primary: "text-onPrimary",
    secondary: "text-textSecondary",
    outline: "text-textPrimary",
    ghost: "text-primary",
    danger: "text-background",
};

const spinnerColor: Record<Variant, string> = {
    primary: colors.onPrimary,
    secondary: colors.textPrimary,
    outline: colors.textPrimary,
    ghost: colors.primary,
    danger: colors.background,
};

const sizeStyles: Record<Size, { container: string; text: string; spinner: string }> = {
    sm: { container: "px-3 py-1.5 rounded-md", text: "text-sm", spinner: "scale-[0.8]" },
    md: { container: "px-4 py-3 rounded-md", text: "text-base", spinner: "" },
    lg: { container: "px-6 py-4 rounded-md", text: "text-lg", spinner: "" },
};

export function Button({ title, variant = "primary", size = "md", loading = false,fullWidth = false, leftIcon, rightIcon, disabled,className = "", textClassName, onPress, ...rest}: ButtonProps) {
    const isDisabled = disabled || loading;

    const handlePress: PressableProps["onPress"] = (event) => {
        haptics.tap();
        onPress?.(event);
    };

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isDisabled, busy: loading }}
            disabled={isDisabled}
            className={twMerge(
                "flex-row items-center justify-center gap-2",
                containerStyles[variant],
                sizeStyles[size].container,
                fullWidth ? "w-full" : "self-start",
                isDisabled && "opacity-50",
                className,
            )}
            {...rest}
            onPress={handlePress}
        >
            {loading ? (
                <View className={`h-0 justify-center ${sizeStyles[size].spinner}`}>
                    <ActivityIndicator size="small" color={spinnerColor[variant]} />
                </View>
            ) : (
                leftIcon && <View>{leftIcon}</View>
            )}
            <Text className={twMerge("font-semibold", textStyles[variant], sizeStyles[size].text, textClassName)}>
                {title}
            </Text>
            {rightIcon && <View>{rightIcon}</View>}
        </Pressable>
    );
}