import { View, ViewProps, type ScrollViewProps } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Edge, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { cssInterop } from "nativewind";

export const SCREEN_GUTTER = 8;
const FOCUSED_FIELD_KEYBOARD_GAP = 96;

cssInterop(KeyboardAwareScrollView, {
    className: "style",
    contentContainerClassName: "contentContainerStyle",
});

type ScreenProps = ViewProps & {
    scroll?: boolean;
    padded?: boolean;
    edges?: Edge[];
    className?: string;
    refreshControl?: ScrollViewProps["refreshControl"];
};

export function Screen({
    children,
    scroll = false,
    padded = true,
    edges = ["top", "bottom", "left", "right"],
    className = "",
    refreshControl,
    style,
    ...rest
}: ScreenProps) {
    const insets = useSafeAreaInsets();
    const padding = padded ? { paddingHorizontal: SCREEN_GUTTER, paddingVertical: SCREEN_GUTTER } : undefined;
    const bottomInsetUnderKeyboard = edges.includes("bottom") ? insets.bottom : 0;

    return (
        <SafeAreaView edges={edges} className="flex-1 bg-background">
            {scroll ? (
                <KeyboardAwareScrollView
                    mode="layout"
                    bottomOffset={FOCUSED_FIELD_KEYBOARD_GAP}
                    extraKeyboardSpace={-bottomInsetUnderKeyboard}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerClassName={`grow ${className}`}
                    contentContainerStyle={padding}
                    refreshControl={refreshControl}
                    style={style}
                    {...rest}
                >
                    {children}
                </KeyboardAwareScrollView>
            ) : (
                <View className={`flex-1 ${className}`} style={[padding, style]} {...rest}>
                    {children}
                </View>
            )}
        </SafeAreaView>
    );
}
