import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
    Keyboard,
    Modal as RNModal,
    ModalProps as RNModalProps,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    useWindowDimensions,
    type LayoutChangeEvent,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type ScrollViewInstance,
} from "react-native";
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Entypo from "@expo/vector-icons/Entypo";
import { twMerge } from "tailwind-merge";
import { colors } from "@/theme";
import { createStore, useStore } from "@/lib/store";
import { ToastHost } from "./Toast";
import { ModalScrollView, NO_ACTIVE_SCROLL, SheetGestureContext, type SheetGesture } from "./ModalScroll";

export const MODAL_MIN_HEIGHT_RATIO = 0.7;
export const MODAL_MAX_HEIGHT_RATIO = 0.9;

type ModalProps = Omit<RNModalProps, "visible" | "onRequestClose" | "animationType" | "transparent"> & {
    visible: boolean;
    onClose: () => void;
    dismissOnBackdrop?: boolean;
    title?: string;
    titleAccessory?: ReactNode;
    subtitle?: string;
    header?: ReactNode;
    footer?: ReactNode;
    scrollable?: boolean;
    maxHeightRatio?: number;
    className?: string;
};

const OPEN_DURATION_MS = 260;
const CLOSE_DURATION_MS = 200;
const SNAP_BACK_DURATION_MS = 180;
const DRAG_ACTIVATION_DISTANCE = 8;
const DISMISS_DRAG_RATIO = 0.25;
const DISMISS_VELOCITY = 900;
const TOP_GAP = 24;
const KEYBOARD_BOTTOM_PADDING = 12;
const FOCUSED_INPUT_MARGIN = 16;
const REFUSED_CLOSE_CHECK_MS = 50;
const SHEET_RADIUS = 12;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "flex-end",
    },
    sheet: {
        width: "100%",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderTopLeftRadius: SHEET_RADIUS,
        borderTopRightRadius: SHEET_RADIUS,
    },
    keyboardFiller: {
        position: "absolute",
        top: "100%",
        left: -1,
        right: -1,
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderLeftWidth: 1,
        borderRightWidth: 1,
    },
});

type FooterStore = ReturnType<typeof createStore<{ node: ReactNode }>>;

const ModalFooterContext = createContext<FooterStore | null>(null);

export function ModalFooter({ children }: { children: ReactNode }) {
    const store = useContext(ModalFooterContext);

    useLayoutEffect(() => {
        store?.setState({ node: children });
    });

    useLayoutEffect(() => () => store?.setState({ node: null }), [store]);

    return null;
}

function useScrollToFocusedInput(enabled: boolean) {
    const scrollRef = useRef<ScrollViewInstance>(null);
    const offset = useRef(0);
    const viewportHeight = useRef(0);

    useEffect(() => {
        if (!enabled) return;
        const subscription = Keyboard.addListener("keyboardDidShow", () => {
            const input = TextInput.State.currentlyFocusedInput();
            const content = scrollRef.current?.getInnerViewRef();
            if (!input || !content) return;
            input.measureLayout(content, (_x, y, _width, height) => {
                const visibleTop = offset.current;
                const visibleBottom = offset.current + viewportHeight.current;
                if (y + height + FOCUSED_INPUT_MARGIN > visibleBottom) {
                    scrollRef.current?.scrollTo({ y: y + height + FOCUSED_INPUT_MARGIN - viewportHeight.current, animated: true });
                } else if (y - FOCUSED_INPUT_MARGIN < visibleTop) {
                    scrollRef.current?.scrollTo({ y: Math.max(0, y - FOCUSED_INPUT_MARGIN), animated: true });
                }
            });
        });
        return () => subscription.remove();
    }, [enabled]);

    const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        offset.current = e.nativeEvent.contentOffset.y;
    };

    const onLayout = (e: LayoutChangeEvent) => {
        viewportHeight.current = e.nativeEvent.layout.height;
    };

    return { scrollRef, onScroll, onLayout };
}

export function Modal({
    visible,
    onClose,
    dismissOnBackdrop = true,
    title,
    titleAccessory,
    subtitle,
    header,
    footer,
    scrollable = true,
    maxHeightRatio = MODAL_MAX_HEIGHT_RATIO,
    className = "",
    children,
    ...rest
}: ModalProps) {
    const { height: screenHeight } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const keyboard = useReanimatedKeyboardAnimation();
    const [footerStore] = useState<FooterStore>(() => createStore<{ node: ReactNode }>({ node: null }));
    const slottedFooter = useStore(footerStore, (s) => s.node);
    const footerContent = footer ?? slottedFooter;
    const { scrollRef, onScroll, onLayout } = useScrollToFocusedInput(visible && scrollable);

    const [mounted, setMounted] = useState(visible);
    const [prevVisible, setPrevVisible] = useState(visible);
    const closing = useRef(false);
    const visibleRef = useRef(visible);
    const mountedRef = useRef(mounted);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    if (visible !== prevVisible) {
        setPrevVisible(visible);
        if (visible) setMounted(true);
    }

    const progress = useSharedValue(0);
    const dragY = useSharedValue(0);
    const sheetHeight = useSharedValue(screenHeight);

    useEffect(() => {
        visibleRef.current = visible;
        mountedRef.current = mounted;
    });

    useEffect(
        () => () => {
            if (timer.current) clearTimeout(timer.current);
        },
        [],
    );

    const animateTo = useCallback(
        (target: 0 | 1, duration: number, done?: () => void) => {
            if (timer.current) clearTimeout(timer.current);
            timer.current = null;
            progress.set(withTiming(target, { duration, easing: target === 1 ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic) }));
            if (done) {
                timer.current = setTimeout(() => {
                    timer.current = null;
                    done();
                }, duration);
            }
        },
        [progress],
    );

    const show = useCallback(() => {
        closing.current = false;
        dragY.set(0);
        animateTo(1, OPEN_DURATION_MS);
    }, [animateTo, dragY]);

    const hide = useCallback(() => {
        const duration = progress.get() === 0 ? 0 : CLOSE_DURATION_MS;
        animateTo(0, duration, () => setMounted(false));
    }, [animateTo, progress]);

    const dismiss = useCallback(() => {
        if (closing.current) return;
        closing.current = true;
        Keyboard.dismiss();
        animateTo(0, CLOSE_DURATION_MS, () => {
            onClose();
            setTimeout(() => {
                if (visibleRef.current && mountedRef.current) show();
            }, REFUSED_CLOSE_CHECK_MS);
        });
    }, [animateTo, onClose, show]);

    useEffect(() => {
        if (visible) {
            show();
            return;
        }
        if (mountedRef.current) hide();
    }, [visible, show, hide]);

    const activeScrollId = useSharedValue(NO_ACTIVE_SCROLL);
    const activeScrollOffset = useSharedValue(0);
    const sheetDragging = useSharedValue(false);
    const dragStart = useSharedValue(0);
    const lastTranslation = useSharedValue(0);
    const claimedTouch = useRef(-1);

    const pan = usePanGesture({
        activeOffsetY: DRAG_ACTIVATION_DISTANCE,
        failOffsetX: DRAG_ACTIVATION_DISTANCE,
        onUpdate: (e) => {
            const translation = e.translationY;
            if (!sheetDragging.get()) {
                const inScroll = activeScrollId.get() !== NO_ACTIVE_SCROLL;
                const movingDown = translation > lastTranslation.get();
                if (!inScroll) {
                    sheetDragging.set(true);
                    dragStart.set(0);
                } else if (movingDown && activeScrollOffset.get() <= 0) {
                    sheetDragging.set(true);
                    dragStart.set(translation);
                }
            }
            lastTranslation.set(translation);
            if (sheetDragging.get()) dragY.set(Math.max(0, translation - dragStart.get()));
        },
        onDeactivate: (e) => {
            if (!sheetDragging.get()) return;
            const dragged = dragY.get();
            const shouldDismiss = dragged > sheetHeight.get() * DISMISS_DRAG_RATIO || (dragged > 0 && e.velocityY > DISMISS_VELOCITY);
            if (shouldDismiss) scheduleOnRN(dismiss);
            else dragY.set(withTiming(0, { duration: SNAP_BACK_DURATION_MS, easing: Easing.out(Easing.cubic) }));
        },
        onFinalize: () => {
            sheetDragging.set(false);
            lastTranslation.set(0);
            activeScrollId.set(NO_ACTIVE_SCROLL);
        },
    });

    const claimTouch = useCallback((timestamp: number) => {
        if (claimedTouch.current === timestamp) return false;
        claimedTouch.current = timestamp;
        return true;
    }, []);

    const sheetGesture: SheetGesture = { pan, activeScrollId, activeScrollOffset, claimTouch };

    const restingBottomPadding = insets.bottom + 16;

    const containerStyle = useAnimatedStyle(() => ({
        paddingBottom: Math.abs(keyboard.height.get()),
    }));

    const sheetStyle = useAnimatedStyle(() => {
        const available = screenHeight - Math.abs(keyboard.height.get()) - insets.top - TOP_GAP;
        return {
            minHeight: Math.min(screenHeight * MODAL_MIN_HEIGHT_RATIO, available),
            maxHeight: Math.min(screenHeight * maxHeightRatio, available),
            paddingBottom: interpolate(keyboard.progress.get(), [0, 1], [restingBottomPadding, KEYBOARD_BOTTOM_PADDING]),
            transform: [{ translateY: (1 - progress.get()) * sheetHeight.get() + dragY.get() }],
        };
    });

    const keyboardFillerStyle = useAnimatedStyle(() => ({
        height: Math.abs(keyboard.height.get()) + SHEET_RADIUS,
    }));

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: progress.get() * (1 - Math.min(dragY.get() / Math.max(sheetHeight.get(), 1), 1)),
    }));

    const onSheetLayout = (e: LayoutChangeEvent) => {
        sheetHeight.set(e.nativeEvent.layout.height);
    };

    const contentClass = twMerge("px-4", className);

    return (
        <RNModal
            visible={mounted}
            onRequestClose={dismiss}
            transparent
            statusBarTranslucent
            navigationBarTranslucent
            animationType="none"
            {...rest}
        >
            <GestureHandlerRootView style={{ flex: 1 }}>
                <Animated.View style={[styles.container, containerStyle]}>
                    <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Close modal"
                            onPress={dismissOnBackdrop ? dismiss : undefined}
                            className="flex-1 bg-black/60"
                        />
                    </Animated.View>
                    <GestureDetector gesture={pan}>
                        <Animated.View onLayout={onSheetLayout} style={[styles.sheet, sheetStyle]}>
                            <Animated.View pointerEvents="none" style={[styles.keyboardFiller, keyboardFillerStyle]} />
                            <View className="px-4 pb-3 pt-2">
                                <View className="mb-3 h-1 w-10 self-center rounded-full bg-borderStrong" />
                                <View className="flex-row items-start gap-3">
                                    <View className="flex-1">
                                        {header}
                                        {title && (
                                            <View className="flex-row items-center gap-1.5">
                                                <Text className="text-textPrimary text-lg font-semibold shrink">{title}</Text>
                                                {titleAccessory}
                                            </View>
                                        )}
                                        {subtitle && <Text className="text-textMuted text-xs">{subtitle}</Text>}
                                    </View>
                                    <Pressable
                                        onPress={dismiss}
                                        hitSlop={12}
                                        accessibilityRole="button"
                                        accessibilityLabel="Close"
                                        className="active:opacity-60"
                                    >
                                        <Entypo name="cross" size={22} color={colors.textMuted} />
                                    </Pressable>
                                </View>
                            </View>
                            <SheetGestureContext.Provider value={sheetGesture}>
                                <ModalFooterContext.Provider value={footerStore}>
                                    {scrollable ? (
                                        <ModalScrollView
                                            ref={scrollRef}
                                            onScroll={onScroll}
                                            onLayout={onLayout}
                                            style={{ flexGrow: 1, flexShrink: 1 }}
                                            contentContainerClassName={contentClass}
                                            keyboardShouldPersistTaps="handled"
                                            keyboardDismissMode="interactive"
                                            showsVerticalScrollIndicator={false}
                                        >
                                            {children}
                                        </ModalScrollView>
                                    ) : (
                                        <View style={{ flexGrow: 1, flexShrink: 1 }} className={contentClass}>
                                            {children}
                                        </View>
                                    )}
                                </ModalFooterContext.Provider>
                            </SheetGestureContext.Provider>
                            {footerContent != null && <View className="gap-2 px-4 pt-3">{footerContent}</View>}
                        </Animated.View>
                    </GestureDetector>
                </Animated.View>
            </GestureHandlerRootView>
            <ToastHost active={visible} />
        </RNModal>
    );
}
