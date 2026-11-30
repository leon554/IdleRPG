import { Image, View } from "react-native";
import type { ClaimedItem, ItemStack } from "@idlerpg/shared";
import { itemImage, type ItemRef } from "./itemImages";
import { pixelatedOnWeb, snapToPixelGrid } from "./pixelArt";

export const itemRefOf = (item: ItemStack | ClaimedItem): ItemRef =>
    item.type === "resource" ? { type: "resource", id: item.resource.id } : { type: "equipment", id: item.equipment.id };

const FRAME_BORDER = 1;
const FRAME_PADDING = 4;
const TINT_OPACITY = 0.10;
type Props = {
    item: ItemRef;
    size?: number;
    rarity?: { color: string };
};

export function ItemIcon({ item, size = 32, rarity }: Props) {
    const image = (imageSize: number) => (
        <Image
            source={itemImage(item)}
            style={[{ width: imageSize, height: imageSize }, pixelatedOnWeb]}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
        />
    );

    if (!rarity) {
        return (
            <View className="items-center justify-center" style={{ width: size, height: size }}>
                {image(snapToPixelGrid(size, size))}
            </View>
        );
    }

    const inner = size - 2 * FRAME_BORDER;
    return (
        <View
            className="items-center justify-center rounded-md overflow-hidden"
            style={{ width: size, height: size, borderWidth: FRAME_BORDER, borderColor: rarity.color }}
        >
            <View className="absolute inset-0" style={{ backgroundColor: rarity.color, opacity: TINT_OPACITY }} />
            {image(snapToPixelGrid(inner - 2 * FRAME_PADDING, inner - 2 * FRAME_PADDING))}
        </View>
    );
}
