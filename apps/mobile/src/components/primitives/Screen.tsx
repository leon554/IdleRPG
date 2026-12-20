import { ScrollView, View, ViewProps, type ScrollViewProps } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";

export const SCREEN_GUTTER = 8;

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
    const padding = padded ? { paddingHorizontal: SCREEN_GUTTER, paddingVertical: SCREEN_GUTTER } : undefined;

    return (
        <SafeAreaView edges={edges} className="flex-1 bg-background">
            {scroll ? (
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerClassName={`grow ${className}`}
                    contentContainerStyle={padding}
                    refreshControl={refreshControl}
                    style={style}
                    {...rest}
                >
                    {children}
                </ScrollView>
            ) : (
                <View className={`flex-1 ${className}`} style={[padding, style]} {...rest}>
                    {children}
                </View>
            )}
        </SafeAreaView>
    );
}
