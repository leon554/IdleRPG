import { Text, View, type DimensionValue } from "react-native";
import { Skeleton } from "./Skeleton";

const BAR_VERTICAL_INSET = "15%";

type SkeletonTextProps = {
    className: string;
    width: DimensionValue;
    pulse?: boolean;
    raised?: boolean;
};

export function SkeletonText({ className, width, pulse = true, raised = false }: SkeletonTextProps) {
    return (
        <View style={{ width }}>
            <Text className={`${className} opacity-0`} numberOfLines={1}>0</Text>
            <Skeleton
                height="auto"
                pulse={pulse}
                raised={raised}
                style={{ position: "absolute", left: 0, right: 0, top: BAR_VERTICAL_INSET, bottom: BAR_VERTICAL_INSET }}
            />
        </View>
    );
}
