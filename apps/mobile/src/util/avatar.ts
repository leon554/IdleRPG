import { profileColorCode, RARITIES, type AvatarColorCode } from "@idlerpg/shared";
import { colors } from "@/theme";

const PIXEL_COLORS: Record<AvatarColorCode, string> = {
    a: colors.primary,
    b: colors.success,
    c: colors.warning,
    d: colors.danger,
    e: colors.info,
    f: RARITIES.rare.color,
    g: RARITIES.epic.color,
    h: RARITIES.mythical.color,
    i: RARITIES.common.color,
};

export const profileColor = (profileString: string) => {
    const code = profileColorCode(profileString);
    return code ? PIXEL_COLORS[code] : colors.primary;
};
