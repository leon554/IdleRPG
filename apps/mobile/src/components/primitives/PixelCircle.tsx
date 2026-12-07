import Svg, { Circle, Path } from "react-native-svg";
import { useMemo } from "react";
import { colors } from "@/theme";
import { profileRows } from "@idlerpg/shared";
import { profileColor } from "@/util/avatar";

const GRID_SIZE = 5;
const PADDING = 1.5;
const VIEW_SIZE = GRID_SIZE + PADDING * 2;
const CENTRE = GRID_SIZE / 2;
const BORDER_WIDTH = 0.2;
const BACKGROUND_RADIUS = VIEW_SIZE / 2 - BORDER_WIDTH / 2;

type Pixel = { x: number; y: number };

const pixelSquare = ({ x, y }: Pixel) => `M${x} ${y} h1 v1 h-1 z`;

const filledPixels = (rows: string[]): Pixel[] =>
    rows.flatMap((row, y) => [...row].flatMap((cell, x) => (cell === "1" ? [{ x, y }] : [])));

type PixelCircleProps = {
    size?: number;
    profileString: string;
};

export function PixelCircle({ size = 48, profileString }: PixelCircleProps) {
    const shapePath = useMemo(
        () => filledPixels(profileRows(profileString)).map(pixelSquare).join(" "),
        [profileString],
    );

    return (
        <Svg width={size} height={size} viewBox={`${-PADDING} ${-PADDING} ${VIEW_SIZE} ${VIEW_SIZE}`}>
            <Circle
                cx={CENTRE}
                cy={CENTRE}
                r={BACKGROUND_RADIUS}
                fill={colors.surfaceRaised}
                stroke={colors.border}
                strokeWidth={BORDER_WIDTH}
            />
            <Path d={shapePath} fill={profileColor(profileString)} />
        </Svg>
    );
}
