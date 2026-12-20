import { describe, expect, it } from "vitest";
import {
    AVATAR_COLOR_CODES,
    isValidProfileString,
    PROFILE_STRING_LENGTH,
    profileColorCode,
    profileRows,
    randomProfileString,
    withRandomColor,
    withRandomShape,
} from "../src/avatar.js";

const VALID = "2bcd4a";
const shape = (profile: string) => profile.slice(0, PROFILE_STRING_LENGTH - 1);
const color = (profile: string) => profile.at(-1);

describe("isValidProfileString", () => {
    it("accepts a well-formed profile", () => {
        expect(isValidProfileString(VALID)).toBe(true);
    });

    it.each([
        ["too short", "2bcd4"],
        ["too long", "2bcd4aa"],
        ["empty", ""],
        ["edge code in a middle row", "21cd4a"],
        ["middle code in an edge row", "abcd4a"],
        ["unknown colour", "2bcd4z"],
        ["unknown row code", "2xcd4a"],
    ])("rejects a profile that is %s", (_, profile) => {
        expect(isValidProfileString(profile)).toBe(false);
    });
});

describe("randomProfileString", () => {
    it("always makes a valid profile", () => {
        for (let i = 0; i < 1000; i++) expect(isValidProfileString(randomProfileString())).toBe(true);
    });
});

describe("withRandomColor", () => {
    it("keeps the shape and always changes the colour", () => {
        for (let i = 0; i < 200; i++) {
            const next = withRandomColor(VALID);
            expect(isValidProfileString(next)).toBe(true);
            expect(shape(next)).toBe(shape(VALID));
            expect(color(next)).not.toBe(color(VALID));
        }
    });
});

describe("withRandomShape", () => {
    it("keeps the colour", () => {
        for (let i = 0; i < 200; i++) {
            const next = withRandomShape(VALID);
            expect(isValidProfileString(next)).toBe(true);
            expect(color(next)).toBe(color(VALID));
        }
    });
});

describe("profileRows", () => {
    const ROW = /^[01]{5}$/;

    it("turns a profile into five rows of five pixels", () => {
        for (let i = 0; i < 200; i++) {
            const rows = profileRows(randomProfileString());
            expect(rows).toHaveLength(PROFILE_STRING_LENGTH - 1);
            for (const row of rows) expect(row).toMatch(ROW);
        }
    });

    it("draws the same shape for the same codes whatever the colour", () => {
        expect(profileRows(withRandomColor(VALID))).toEqual(profileRows(VALID));
    });

    it("draws each row from its own code, and different codes draw different rows", () => {
        const rowsByCode = Array.from({ length: PROFILE_STRING_LENGTH - 1 }, () => new Map<string, string>());
        for (let i = 0; i < 500; i++) {
            const profile = randomProfileString();
            profileRows(profile).forEach((row, position) => {
                const code = profile.charAt(position);
                expect(rowsByCode[position].get(code) ?? row).toBe(row);
                rowsByCode[position].set(code, row);
            });
        }
        for (const rows of rowsByCode) {
            expect(rows.size).toBeGreaterThan(1);
            expect(new Set(rows.values()).size).toBe(rows.size);
        }
    });

    it("shows unknown codes as empty rows", () => {
        expect(profileRows("xxxxxa")).toEqual(["00000", "00000", "00000", "00000", "00000"]);
        expect(profileRows("")).toEqual(["00000", "00000", "00000", "00000", "00000"]);
    });
});

describe("profileColorCode", () => {
    it("reads the colour code", () => {
        for (const code of AVATAR_COLOR_CODES) expect(profileColorCode(`${shape(VALID)}${code}`)).toBe(code);
    });

    it("returns null for an unknown colour", () => {
        expect(profileColorCode("2bcd4z")).toBeNull();
        expect(profileColorCode("2bcd")).toBeNull();
    });
});
