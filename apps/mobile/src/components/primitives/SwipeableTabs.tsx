import { createContext, startTransition, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ScrollView, View, type LayoutChangeEvent } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { GestureDetector, GestureStateManager, useNativeGesture, usePanGesture, type PanGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { twMerge } from "tailwind-merge";
import { haptics } from "@/lib/haptics";

const SWIPE_ACTIVATION_DISTANCE = 12;
const VERTICAL_FAIL_DISTANCE = 10;
const FLICK_VELOCITY = 500;
const SETTLE_DURATION_MS = 220;
const PAGE_GAP = 16;
const GESTURE_REQUEST_TTL_MS = 1000;
const BACK_EDGE_WIDTH = 24;
const BACK_SWIPE_SLOP = 4;

function settle(target: number) {
    "worklet";
    return withTiming(target, { duration: SETTLE_DURATION_MS, easing: Easing.out(Easing.cubic) });
}

const SwipeTabsGestureContext = createContext<PanGesture | null>(null);

export function useTabPosition<T>(values: readonly T[], value: T): SharedValue<number> {
    return useSharedValue(Math.max(0, values.indexOf(value)));
}

export function useSwipeableTabs<T extends string>(values: readonly T[], initial: T) {
    const [value, setValue] = useState(initial);
    const position = useTabPosition(values, initial);
    const animationTarget = useTabPosition(values, initial);

    const select = useCallback(
        (next: T) => {
            const index = values.indexOf(next);
            if (index === -1) return;
            animationTarget.set(index);
            position.set(settle(index));
            startTransition(() => setValue(next));
        },
        [values, position, animationTarget],
    );

    return { values, value, onChange: setValue, position, animationTarget, select };
}

type SwipeableTabsProps<T extends string> = {
    values: readonly T[];
    value: T;
    onChange: (value: T) => void;
    position: SharedValue<number>;
    animationTarget?: SharedValue<number>;
    renderPage: (value: T) => ReactNode;
    className?: string;
    backSwipe?: boolean;
};

export function SwipeableTabs<T extends string>({ values, value, onChange, position, animationTarget, renderPage, className = "", backSwipe = false }: SwipeableTabsProps<T>) {
    const index = Math.max(0, values.indexOf(value));
    const lastIndex = values.length - 1;
    const pageWidth = useSharedValue(0);
    const dragStart = useSharedValue(0);
    const touchStart = useSharedValue({ x: 0, y: 0 });
    const dragging = useSharedValue(false);
    const requestedIndex = useSharedValue(index);
    const gestureRequests = useRef<{ index: number; at: number }[]>([]);
    const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([index]));
    const [measured, setMeasured] = useState(false);

    if (!visited.has(index)) setVisited(new Set(visited).add(index));

    useEffect(() => {
        const now = Date.now();
        const requests = gestureRequests.current.filter((r) => now - r.at < GESTURE_REQUEST_TTL_MS);
        const fromGesture = requests.map((r) => r.index).lastIndexOf(index);
        gestureRequests.current = fromGesture === -1 ? [] : requests.slice(fromGesture + 1);
        if (fromGesture !== -1) return;
        requestedIndex.set(index);
        if (animationTarget?.get() === index) return;
        animationTarget?.set(index);
        if (!dragging.get()) position.set(settle(index));
    }, [index, position, animationTarget, requestedIndex, dragging]);

    const changeTo = useCallback(
        (next: number) => {
            const nextValue = values[next];
            if (nextValue === undefined) return;
            gestureRequests.current.push({ index: next, at: Date.now() });
            haptics.selection();
            onChange(nextValue);
        },
        [values, onChange],
    );

    const pan = usePanGesture({
        activeOffsetX: [-SWIPE_ACTIVATION_DISTANCE, SWIPE_ACTIVATION_DISTANCE],
        failOffsetY: [-VERTICAL_FAIL_DISTANCE, VERTICAL_FAIL_DISTANCE],
        onTouchesDown: (e) => {
            const touch = e.allTouches[0];
            if (!touch) return;
            touchStart.set({ x: touch.absoluteX, y: touch.absoluteY });
            if (backSwipe && touch.absoluteX < BACK_EDGE_WIDTH) GestureStateManager.fail(e.handlerTag);
        },
        onTouchesMove: (e) => {
            const touch = e.allTouches[0];
            if (!backSwipe || !touch || position.get() > 0.01) return;
            const dx = touch.absoluteX - touchStart.get().x;
            const dy = Math.abs(touch.absoluteY - touchStart.get().y);
            if (dx > BACK_SWIPE_SLOP && dx > dy) GestureStateManager.fail(e.handlerTag);
        },
        onActivate: () => {
            cancelAnimation(position);
            dragging.set(true);
            dragStart.set(position.get());
        },
        onUpdate: (e) => {
            const w = pageWidth.get();
            if (w <= 0) return;
            position.set(Math.min(lastIndex, Math.max(0, dragStart.get() - e.translationX / w)));
        },
        onDeactivate: (e) => {
            const current = position.get();
            let target = Math.round(current);
            if (e.velocityX < -FLICK_VELOCITY) target = Math.ceil(current);
            else if (e.velocityX > FLICK_VELOCITY) target = Math.floor(current);
            target = Math.min(lastIndex, Math.max(0, target));
            dragging.set(false);
            animationTarget?.set(target);
            position.set(settle(target));
            if (target === requestedIndex.get()) return;
            requestedIndex.set(target);
            scheduleOnRN(changeTo, target);
        },
    });

    const rowStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: -position.get() * pageWidth.get() }],
    }));

    const onLayout = (e: LayoutChangeEvent) => {
        const width = e.nativeEvent.layout.width;
        if (width === pageWidth.get()) return;
        pageWidth.set(width);
        if (width > 0 && !measured) setMeasured(true);
    };

    const pageShare = `${100 / values.length}%` as const;

    const shouldRender = (i: number) => visited.has(i) || Math.abs(i - index) <= 1;

    return (
        <SwipeTabsGestureContext.Provider value={pan}>
            <GestureDetector gesture={pan}>
                <View onLayout={onLayout} style={{ marginHorizontal: -PAGE_GAP / 2 }} className={twMerge("overflow-hidden", className)}>
                    <Animated.View style={[{ flexDirection: "row", width: `${values.length * 100}%`, flexGrow: 1, flexShrink: 1, opacity: measured ? 1 : 0 }, rowStyle]}>
                        {values.map((pageValue, i) => (
                            <View
                                key={pageValue}
                                style={{ width: pageShare, paddingHorizontal: PAGE_GAP / 2 }}
                                pointerEvents={i === index ? "auto" : "none"}
                                accessibilityElementsHidden={i !== index}
                                importantForAccessibility={i === index ? "auto" : "no-hide-descendants"}
                            >
                                {shouldRender(i) ? renderPage(pageValue) : null}
                            </View>
                        ))}
                    </Animated.View>
                </View>
            </GestureDetector>
        </SwipeTabsGestureContext.Provider>
    );
}

export function useSwipeTabsGesture(): PanGesture | undefined {
    return useContext(SwipeTabsGestureContext) ?? undefined;
}

export function SwipeTabsIgnore({ children }: { children: ReactNode }) {
    const pager = useSwipeTabsGesture();
    const claim = usePanGesture({ minDistance: 0, cancelsJSResponder: false, block: pager });
    return (
        <GestureDetector gesture={claim}>
            <View>{children}</View>
        </GestureDetector>
    );
}

export function SwipeTabsHorizontalScroll(props: ComponentProps<typeof ScrollView>) {
    const pager = useSwipeTabsGesture();
    const native = useNativeGesture({ block: pager, disableReanimated: true });
    return (
        <GestureDetector gesture={native}>
            <ScrollView {...props} />
        </GestureDetector>
    );
}
