import { PixelRatio, Platform, type ImageStyle } from "react-native";

// Shared by everything that draws the 24x24 pixel art (ItemIcon, Gold's coin)
const SPRITE_PIXELS = 24;    // the art is drawn on a 24x24 grid (the files are that, upscaled 8x)

// Pixel art only stays sharp when every art pixel covers a whole number of screen pixels.
// Returns the size (in points) closest to `target` where that's true on this screen, never more than `max`.
// e.g. on a 3x screen: 22pt → 66px would be 2.75 px per art pixel (blurry), so it snaps to 16pt = 48px = 2 each.
// If even 1 screen pixel per art pixel is bigger than `max` (tiny icons on a 1x screen), it uses `target` and accepts some unevenness.
export function snapToPixelGrid(target: number, max: number): number {
    const ratio = PixelRatio.get();
    const toPoints = (perArtPixel: number) => (perArtPixel * SPRITE_PIXELS) / ratio;
    let perArtPixel = Math.max(1, Math.round((target * ratio) / SPRITE_PIXELS));
    while (perArtPixel > 1 && toPoints(perArtPixel) > max) perArtPixel--;
    const size = toPoints(perArtPixel);
    return size > max ? Math.min(target, max) : size;
}

// Browsers smooth scaled images by default; this keeps hard pixel edges (native ignores it)
export const pixelatedOnWeb = Platform.OS === "web" ? ({ imageRendering: "pixelated" } as unknown as ImageStyle) : null;
