import { PixelRatio, Platform, type ImageStyle } from "react-native";

const SPRITE_PIXELS = 32;

export function snapToPixelGrid(target: number, max: number): number {
    const ratio = PixelRatio.get();
    const toPoints = (perArtPixel: number) => (perArtPixel * SPRITE_PIXELS) / ratio;
    let perArtPixel = Math.max(1, Math.round((target * ratio) / SPRITE_PIXELS));
    while (perArtPixel > 1 && toPoints(perArtPixel) > max) perArtPixel--;
    const size = toPoints(perArtPixel);
    return size > max ? Math.min(target, max) : size;
}

export const pixelatedOnWeb = Platform.OS === "web" ? ({ imageRendering: "pixelated" } as unknown as ImageStyle) : null;
