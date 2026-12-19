import { createContext, useContext, useId, useRef, type Ref } from "react";
import {
    FlatList,
    ScrollView,
    type FlatListProps,
    type GestureResponderEvent,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type ScrollViewInstance,
    type ScrollViewProps,
} from "react-native";
import { GestureDetector, useNativeGesture, type PanGesture } from "react-native-gesture-handler";
import type { SharedValue } from "react-native-reanimated";

export const NO_ACTIVE_SCROLL = "";

export type SheetGesture = {
    pan: PanGesture;
    activeScrollId: SharedValue<string>;
    activeScrollOffset: SharedValue<number>;
    claimTouch: (timestamp: number) => boolean;
};

export const SheetGestureContext = createContext<SheetGesture | null>(null);

type ModalScrollViewProps = ScrollViewProps & { ref?: Ref<ScrollViewInstance> };

export function ModalScrollView({
    ref,
    onScroll,
    onTouchStart,
    onTouchEnd,
    onTouchCancel,
    scrollEventThrottle = 16,
    bounces,
    overScrollMode,
    ...props
}: ModalScrollViewProps) {
    const sheet = useContext(SheetGestureContext);
    const id = useId();
    const offset = useRef(0);
    const native = useNativeGesture({ simultaneousWith: sheet?.pan, disableReanimated: true });

    const isActive = () => sheet?.activeScrollId.get() === id;
    const allowOverscroll = !sheet || props.refreshControl != null;

    const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        offset.current = e.nativeEvent.contentOffset.y;
        if (isActive()) sheet?.activeScrollOffset.set(offset.current);
        onScroll?.(e);
    };

    const handleTouchStart = (e: GestureResponderEvent) => {
        if (sheet?.claimTouch(e.nativeEvent.timestamp)) {
            sheet.activeScrollOffset.set(offset.current);
            sheet.activeScrollId.set(id);
        }
        onTouchStart?.(e);
    };

    const release = () => {
        if (isActive()) sheet?.activeScrollId.set(NO_ACTIVE_SCROLL);
    };

    const handleTouchEnd = (e: GestureResponderEvent) => {
        release();
        onTouchEnd?.(e);
    };

    const handleTouchCancel = (e: GestureResponderEvent) => {
        release();
        onTouchCancel?.(e);
    };

    const scrollView = (
        <ScrollView
            ref={ref}
            onScroll={handleScroll}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            scrollEventThrottle={scrollEventThrottle}
            bounces={bounces ?? allowOverscroll}
            overScrollMode={overScrollMode ?? (allowOverscroll ? undefined : "never")}
            {...props}
        />
    );

    if (!sheet) return scrollView;

    return <GestureDetector gesture={native}>{scrollView}</GestureDetector>;
}

const renderModalScrollComponent = (props: ScrollViewProps) => <ModalScrollView {...props} />;

export function ModalFlatList<T>(props: FlatListProps<T>) {
    return <FlatList renderScrollComponent={renderModalScrollComponent} {...props} />;
}
