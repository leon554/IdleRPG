import { RARITIES } from "@idlerpg/shared";
import { colors } from "@/theme";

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

const PIXEL_COLORS: CodeTable = {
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

const SHAPE_LENGTH = ROW_TABLES.length;

const randomCode = (table: CodeTable, except?: string) => {
    const codes = Object.keys(table).filter((code) => code !== except);
    return codes[Math.floor(Math.random() * codes.length)];
};

const shapePart = (profileString: string) => profileString.slice(0, SHAPE_LENGTH);
const colorPart = (profileString: string) => profileString.charAt(SHAPE_LENGTH);

const randomShape = () => ROW_TABLES.map((table) => randomCode(table)).join("");

export const randomProfileString = () => randomShape() + randomCode(PIXEL_COLORS);

export const withRandomShape = (profileString: string) => randomShape() + colorPart(profileString);

export const withRandomColor = (profileString: string) =>
    shapePart(profileString) + randomCode(PIXEL_COLORS, colorPart(profileString));

export const profileRows = (profileString: string) =>
    ROW_TABLES.map((table, row) => table[profileString.charAt(row)] ?? EMPTY_ROW);

export const profileColor = (profileString: string) => PIXEL_COLORS[colorPart(profileString)] ?? colors.primary;
