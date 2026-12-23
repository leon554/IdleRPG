import { Children, useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { View } from "react-native";
import { useCompactToastContentWidth } from "../primitives/CompactToast";

const GAP = 8;

type RewardFlowProps = {
    centered?: boolean;
    inToast?: boolean;
    children: ReactNode;
};

export function RewardFlow({ centered = false, inToast = false, children }: RewardFlowProps) {
    if (inToast) return <ToastRewardRows>{children}</ToastRewardRows>;

    return <View className={`flex-row flex-wrap items-center gap-2 ${centered ? "justify-center" : ""}`}>{children}</View>;
}

function rowStartsFor(widths: number[], maxWidth: number): number[] {
    const starts = [0];
    let used = 0;
    widths.forEach((width, index) => {
        const next = index === starts[starts.length - 1] ? width : used + GAP + width;
        if (index > 0 && next > maxWidth) {
            starts.push(index);
            used = width;
        } else {
            used = next;
        }
    });
    return starts;
}

function ToastRewardRows({ children }: { children: ReactNode }) {
    const maxWidth = useCompactToastContentWidth();
    const itemRefs = useRef<(ComponentRef<typeof View> | null)[]>([]);
    const [rowStarts, setRowStarts] = useState([0]);
    const items = Children.toArray(children);

    useLayoutEffect(() => {
        const widths = itemRefs.current.slice(0, items.length).map((item) => item?.getBoundingClientRect().width ?? 0);
        const next = rowStartsFor(widths, maxWidth);
        setRowStarts((current) => (current.join() === next.join() ? current : next));
    }, [items.length, maxWidth]);

    return (
        <View style={{ gap: GAP }}>
            {rowStarts.map((start, row) => (
                <View key={start} className="flex-row items-center justify-center" style={{ gap: GAP }}>
                    {items.slice(start, rowStarts[row + 1]).map((item, offset) => (
                        <View key={start + offset} ref={(view) => { itemRefs.current[start + offset] = view; }}>
                            {item}
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );
}
