import type { ReactNode } from "react";
import { Modal as RNModal, ModalProps as RNModalProps, Pressable, Text, View, type DimensionValue } from "react-native";
import Entypo from "@expo/vector-icons/Entypo";
import { colors } from "@/theme";
import { ToastHost } from "./Toast";

type Variant = "center" | "sheet";

type ModalProps = Omit<RNModalProps, "visible" | "onRequestClose"> & {
    visible: boolean;
    onClose: () => void;
    variant?: Variant;
    dismissOnBackdrop?: boolean;
    topOffset?: DimensionValue;
    title?: string;
    titleAccessory?: ReactNode;
    subtitle?: string;
    header?: ReactNode;
    className?: string;
};

const containerStyles: Record<Variant, string> = {
    center: "flex-1 items-center justify-center px-6",
    sheet: "flex-1 justify-end",
};

const TOP_ANCHORED_CONTAINER = "flex-1 items-center justify-start px-6";

export const MODAL_TOP_OFFSET = "17.5%";

const contentStyles: Record<Variant, string> = {
    center: "w-full max-w-md rounded-md",
    sheet: "w-full rounded-t-md pb-8",
};

const animationTypes: Record<Variant, RNModalProps["animationType"]> = {
    center: "none",
    sheet: "slide",
};

export function Modal({
    visible,
    onClose,
    variant = "center",
    dismissOnBackdrop = true,
    topOffset,
    title,
    titleAccessory,
    subtitle,
    header,
    className = "",
    children,
    ...rest
}: ModalProps) {
    const isTopAnchored = variant === "center" && topOffset !== undefined;
    const containerStyle = isTopAnchored ? TOP_ANCHORED_CONTAINER : containerStyles[variant];

    return (
        <RNModal
            visible={visible}
            onRequestClose={onClose}
            transparent
            statusBarTranslucent
            animationType={animationTypes[variant]}
            {...rest}
        >
            <View className={containerStyle}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close modal"
                    onPress={dismissOnBackdrop ? onClose : undefined}
                    className="absolute inset-0 bg-black/60"
                />
                {isTopAnchored && <View pointerEvents="none" style={{ height: topOffset }} />}
                <View
                    className={`bg-surface border border-border p-4 ${contentStyles[variant]} ${className}`}
                >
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
                            onPress={onClose}
                            hitSlop={12}
                            accessibilityRole="button"
                            accessibilityLabel="Close"
                            className="active:opacity-60"
                        >
                            <Entypo name="cross" size={22} color={colors.textMuted} />
                        </Pressable>
                    </View>
                    {children}
                </View>
            </View>
            <ToastHost active={visible} />
        </RNModal>
    );
}