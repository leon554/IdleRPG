type CodeTable = Record<string, string>;

const EDGE_ROWS: CodeTable = {
    "1": "00000",
    "2": "01010",
    "3": "00100",
    "4": "01110",
};

const MIDDLE_ROWS: CodeTable = {
    a: "00000",
    b: "10001",
    c: "01010",
    d: "01110",
    e: "00100",
    f: "10101",
    g: "11111",
    h: "11011",
};

const ROW_TABLES = [EDGE_ROWS, MIDDLE_ROWS, MIDDLE_ROWS, MIDDLE_ROWS, EDGE_ROWS];

const EMPTY_ROW = "00000";

export const AVATAR_COLOR_CODES = ["a", "b", "c", "d", "e", "f", "g", "h", "i"] as const;

export type AvatarColorCode = (typeof AVATAR_COLOR_CODES)[number];

const SHAPE_LENGTH = ROW_TABLES.length;

export const PROFILE_STRING_LENGTH = SHAPE_LENGTH + 1;

const pickRandom = (options: readonly string[]) => options[Math.floor(Math.random() * options.length)];

const shapePart = (profileString: string) => profileString.slice(0, SHAPE_LENGTH);
const colorPart = (profileString: string) => profileString.charAt(SHAPE_LENGTH);

const randomShape = () => ROW_TABLES.map((table) => pickRandom(Object.keys(table))).join("");

const randomColor = (except?: string) => pickRandom(AVATAR_COLOR_CODES.filter((code) => code !== except));

export const isAvatarColorCode = (code: string): code is AvatarColorCode =>
    (AVATAR_COLOR_CODES as readonly string[]).includes(code);

export const randomProfileString = () => randomShape() + randomColor();

export const withRandomShape = (profileString: string) => randomShape() + colorPart(profileString);

export const withRandomColor = (profileString: string) =>
    shapePart(profileString) + randomColor(colorPart(profileString));

export const profileRows = (profileString: string) =>
    ROW_TABLES.map((table, row) => table[profileString.charAt(row)] ?? EMPTY_ROW);

export const profileColorCode = (profileString: string): AvatarColorCode | null => {
    const code = colorPart(profileString);
    return isAvatarColorCode(code) ? code : null;
};

export const isValidProfileString = (profileString: string) =>
    profileString.length === PROFILE_STRING_LENGTH &&
    ROW_TABLES.every((table, row) => Object.hasOwn(table, profileString.charAt(row))) &&
    isAvatarColorCode(colorPart(profileString));
