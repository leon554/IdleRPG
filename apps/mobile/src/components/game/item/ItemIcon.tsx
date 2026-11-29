import { Image, PixelRatio, Platform, View, type ImageStyle } from "react-native";
import type { ClaimedItem, ItemStack } from "@idlerpg/shared";
import { itemImage, type ItemRef } from "./itemImages";

// The ItemRef for anything that holds a resource or a piece of equipment (stacks, claimed items, equipped gear)
export const itemRefOf = (item: ItemStack | ClaimedItem): ItemRef =>
    item.type === "resource" ? { type: "resource", id: item.resource.id } : { type: "equipment", id: item.equipment.id };

const FRAME_BORDER = 1;
const FRAME_PADDING = 4;     // minimum gap between the border and the image (snapping can make it a little bigger)
const TINT_OPACITY = 0.10;   // soft enough that a sprite stays readable on its own rarity colour
const SPRITE_PIXELS = 24;    // the art is drawn on a 24x24 grid (the files are that, upscaled 8x)

// Pixel art only stays sharp when every art pixel covers a whole number of screen pixels.
// Returns the size (in points) closest to `target` where that's true on this screen, never more than `max`.
// e.g. on a 3x screen: 22pt → 66px would be 2.75 px per art pixel (blurry), so it snaps to 16pt = 48px = 2 each.
function snapToPixelGrid(target: number, max: number): number {
    const ratio = PixelRatio.get();
    const toPoints = (perArtPixel: number) => (perArtPixel * SPRITE_PIXELS) / ratio;
    let perArtPixel = Math.max(1, Math.round((target * ratio) / SPRITE_PIXELS));
    while (perArtPixel > 1 && toPoints(perArtPixel) > max) perArtPixel--;
    return toPoints(perArtPixel);
}

// Browsers smooth scaled images by default; this keeps hard pixel edges (native ignores it)
const pixelatedOnWeb = Platform.OS === "web" ? ({ imageRendering: "pixelated" } as unknown as ImageStyle) : null;

type Props = {
    item: ItemRef;
    size?: number;                    // the whole tile, frame included
    rarity?: { color: string };       // frames the image in this rarity: solid border, tinted background
};

// An item's artwork, optionally framed in a rarity's colour, drawn at a size that keeps the pixel art sharp.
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
        // No frame: centre the snapped image in the requested box so layouts keep their size
        return (
            <View className="items-center justify-center" style={{ width: size, height: size }}>
                {image(snapToPixelGrid(size, size))}
            </View>
        );
    }

    const inner = size - 2 * FRAME_BORDER;                       // the space inside the border
    return (
        <View
            className="items-center justify-center rounded-md overflow-hidden"
            style={{ width: size, height: size, borderWidth: FRAME_BORDER, borderColor: rarity.color }}
        >
            {/* A separate tint layer (not a hex colour with alpha), so any colour format works */}
            <View className="absolute inset-0" style={{ backgroundColor: rarity.color, opacity: TINT_OPACITY }} />
            {/* Capped at the padded space, so the gap is always at least FRAME_PADDING */}
            {image(snapToPixelGrid(inner - 2 * FRAME_PADDING, inner - 2 * FRAME_PADDING))}
        </View>
    );
}
