import { ScrollView, View, ViewProps, type ScrollViewProps } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";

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
    ...rest
}: ScreenProps) {
    const padding = padded ? "px-2 py-2" : "";

    return (
        <SafeAreaView edges={edges} className="flex-1 bg-background">
            {scroll ? (
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerClassName={`grow ${padding} ${className}`}
                    refreshControl={refreshControl}
                    {...rest}
                >
                    {children}
                </ScrollView>
            ) : (
                <View className={`flex-1 ${padding} ${className}`} {...rest}>
                    {children}
                </View>
            )}
        </SafeAreaView>
    );
}