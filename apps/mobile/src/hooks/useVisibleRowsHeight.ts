import { useCallback, useState } from "react";
import type { LayoutChangeEvent } from "react-native";

export function useVisibleRowsHeight(visibleRows: number) {
    const [heights, setHeights] = useState<number[]>([]);

    const onRowLayout = useCallback((index: number) => (e: LayoutChangeEvent) => {
        if (index >= visibleRows) return;
        const height = e.nativeEvent.layout.height;
        setHeights((prev) => {
            if (prev[index] === height) return prev;
            const next = [...prev];
            next[index] = height;
            return next;
        });
    }, [visibleRows]);

    const maxHeight = heights.length ? heights.slice(0, visibleRows).reduce((sum, h) => sum + (h ?? 0), 0) : undefined;

    return { maxHeight, onRowLayout };
}
