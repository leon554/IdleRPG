import { createContext, forwardRef, useContext, useState } from "react";
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";
import { ComponentRef } from "react";

export type TextBoxProps = TextInputProps & {
    label?: string;
    helperText?: string;
    error?: string;
    className?: string;
    raisedSurface?: boolean

    numeric?: boolean;
    allowDecimals?: boolean;
    min?: number;
    max?: number;
    onChangeNumber?: (value: number | null) => void;
};
export type TextBoxRef = ComponentRef<typeof TextInput>;

export const RaisedSurfaceContext = createContext(false);

function sanitizeNumber(text: string, allowDecimals: boolean, allowNegative: boolean) {
    const negative = allowNegative && text.trimStart().startsWith("-");
    let digits = text.replace(allowDecimals ? /[^0-9.]/g : /[^0-9]/g, "");

    if (allowDecimals) {
        const firstDot = digits.indexOf(".");
        if (firstDot !== -1) {
            digits = digits.slice(0, firstDot + 1) + digits.slice(firstDot + 1).replace(/\./g, "");
        }
    }
    return (negative ? "-" : "") + digits;
}

function parseNumber(text: string): number | null {
    if (text === "" || text === "-" || text === "." || text === "-.") return null;
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
}

const clamp = (value: number, min?: number, max?: number) =>
    Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

const stripLeadingZeros = (text: string) => text.replace(/^(-?)0+(?=\d)/, "$1");

function constrainWhileTyping(text: string, min?: number, max?: number): { text: string; value: number | null } {
    const value = parseNumber(text);
    if (value === null) return { text, value: null };

    if (max !== undefined && value > max && value >= 0) return { text: String(max), value: max };
    if (min !== undefined && value < min && value < 0) return { text: String(min), value: min };

    const inRange = (min === undefined || value >= min) && (max === undefined || value <= max);
    return { text, value: inRange ? value : null };
}

export const TextBox = forwardRef<TextBoxRef, TextBoxProps>(function TextBox(
  {
    label, helperText, error, secureTextEntry, editable = true, className = "",
    numeric = false, allowDecimals = false, min, max, onChangeNumber,
    onChangeText, onBlur, keyboardType, inputMode, raisedSurface,
    ...rest
  },
  ref
) {
    const inRaisedSurface = useContext(RaisedSurfaceContext);
    const raised = raisedSurface ?? inRaisedSurface;
    const [hidden, setHidden] = useState(true);
    const isPassword = !!secureTextEntry;
    const hasError = !!error;

    const handleChangeText = (text: string) => {
        if (!numeric) return onChangeText?.(text);

        const cleaned = stripLeadingZeros(sanitizeNumber(text, allowDecimals, min !== undefined && min < 0));
        const constrained = constrainWhileTyping(cleaned, min, max);
        onChangeText?.(constrained.text);
        onChangeNumber?.(constrained.value);
    };

    const handleBlur: TextInputProps["onBlur"] = (e) => {
        if (numeric) {
            const current = parseNumber(sanitizeNumber(String(rest.value ?? ""), allowDecimals, min !== undefined && min < 0));
            if (current !== null) {
                const clamped = clamp(current, min, max);
                if (clamped !== current || String(clamped) !== String(rest.value)) {
                    onChangeText?.(String(clamped));
                    onChangeNumber?.(clamped);
                }
            }
        }
        onBlur?.(e);
    };

    return (
        <View className={`w-full gap-1.5 ${className}`}>
        {label && (
            <Text className="text-sm font-medium text-textSecondary  o">{label}</Text>
        )}

        <View className="justify-center  o">
            <TextInput
                ref={ref}
                editable={editable}
                secureTextEntry={isPassword && hidden}
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.primary}
                cursorColor={colors.primary}
                accessibilityLabel={label}
                accessibilityState={{ disabled: !editable }}
                keyboardType={keyboardType ?? (numeric ? (allowDecimals ? "decimal-pad" : "number-pad") : undefined)}
                inputMode={inputMode ?? (numeric ? (allowDecimals ? "decimal" : "numeric") : undefined)}
                onChangeText={handleChangeText}
                onBlur={handleBlur}
                className={[
                    `rounded-md border ${raised ? "bg-surfaceRaised" : "bg-surface"} px-4 py-3  text-textPrimary outline-none  o`,
                    hasError
                    ? "border-danger focus:border-danger"
                    : raised
                    ? "border-borderStrong/50 focus:border-borderStrong"
                    : "border-border focus:border-borderStrong",
                    isPassword ? "pr-16" : "",
                    editable ? "" : "opacity-50",
                ].join(" ")}
                {...rest}
            />

            {isPassword && (
            <Pressable
                onPress={() => {
                    haptics.selection();
                    setHidden((h) => !h);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={hidden ? "Show password" : "Hide password"}
                className="absolute right-4"
            >
                <Text className="text-sm font-medium text-primary">
                    {hidden ? "Show" : "Hide"}
                </Text>
            </Pressable>
            )}
        </View>

        {hasError ? (
            <Text className="text-sm text-danger">{error}</Text>
        ) : helperText ? (
            <Text className="text-sm text-textMuted  o">{helperText}</Text>
        ) : null}
        </View>
    );
});
