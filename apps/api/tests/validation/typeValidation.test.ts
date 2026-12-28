import { describe, expect, it } from "vitest";
import {
    arrayOf,
    commaSeparated,
    email,
    int,
    isoDate,
    nullable,
    obj,
    object,
    oneOf,
    optional,
    profileString,
    str,
    STRING_PATTERNS,
} from "../../src/validation/typeValidation.js";

const notStrings = [undefined, null, 1, true, {}, [], ["a"]];

describe("str", () => {
    it("accepts any string by default", () => {
        expect(str()("hello")).toBe("hello");
        expect(str()("")).toBe("");
    });

    it.each(notStrings)("rejects %j", (value) => {
        expect(str()(value)).toBeUndefined();
    });

    it("trims by default", () => {
        expect(str()("  hi  ")).toBe("hi");
    });

    it("keeps whitespace when trimming is turned off", () => {
        expect(str({ trim: false })("  hi  ")).toBe("  hi  ");
    });

    it("checks length after trimming", () => {
        expect(str({ minLength: 3 })("  ab  ")).toBeUndefined();
        expect(str({ maxLength: 3 })("  abc  ")).toBe("abc");
    });

    it("enforces min and max length inclusively", () => {
        const validator = str({ minLength: 2, maxLength: 4 });
        expect(validator("a")).toBeUndefined();
        expect(validator("ab")).toBe("ab");
        expect(validator("abcd")).toBe("abcd");
        expect(validator("abcde")).toBeUndefined();
    });

    it("lowercases when asked", () => {
        expect(str({ lowerCase: true })("MiXeD")).toBe("mixed");
    });

    it("checks the pattern against the cleaned-up value", () => {
        const validator = str({ lowerCase: true, pattern: /^[a-z]+$/ });
        expect(validator(" ABC ")).toBe("abc");
        expect(validator("ab1")).toBeUndefined();
    });
});

describe("email", () => {
    it.each(["player@example.com", "a.b+tag@sub.example.co"])("accepts %s", (value) => {
        expect(email(value)).toBe(value);
    });

    it("lowercases and trims", () => {
        expect(email("  Player@Example.COM ")).toBe("player@example.com");
    });

    it.each(["", "player", "player@", "@example.com", "player@example", "pl ayer@example.com", "a@b@c.com"])("rejects %j", (value) => {
        expect(email(value)).toBeUndefined();
    });

    it("accepts up to 254 characters", () => {
        const ofLength = (length: number) => `${"a".repeat(length - "@example.com".length)}@example.com`;
        expect(email(ofLength(254))).toBe(ofLength(254));
        expect(email(ofLength(255))).toBeUndefined();
    });
});

describe("STRING_PATTERNS.PASSWORD_REGEX", () => {
    const valid = "Abcdef1!";

    it("accepts a password with lower, upper, digit and symbol", () => {
        expect(STRING_PATTERNS.PASSWORD_REGEX.test(valid)).toBe(true);
    });

    it.each([
        ["no lowercase", "ABCDEF1!"],
        ["no uppercase", "abcdef1!"],
        ["no digit", "Abcdefg!"],
        ["no symbol", "Abcdefg1"],
        ["too short", "Abcde1!"],
        ["too long", `${valid}${"a".repeat(121)}`],
    ])("rejects a password with %s", (_, password) => {
        expect(STRING_PATTERNS.PASSWORD_REGEX.test(password)).toBe(false);
    });

    it("accepts the longest allowed password", () => {
        expect(STRING_PATTERNS.PASSWORD_REGEX.test(`${valid}${"a".repeat(120)}`)).toBe(true);
    });
});

describe("STRING_PATTERNS.UUID_REGEX", () => {
    it("accepts a uuid in either case", () => {
        expect(STRING_PATTERNS.UUID_REGEX.test("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
        expect(STRING_PATTERNS.UUID_REGEX.test("123E4567-E89B-12D3-A456-426614174000")).toBe(true);
    });

    it.each(["", "123e4567e89b12d3a456426614174000", "123e4567-e89b-12d3-a456-42661417400", "g23e4567-e89b-12d3-a456-426614174000", " 123e4567-e89b-12d3-a456-426614174000"])(
        "rejects %j",
        (value) => {
            expect(STRING_PATTERNS.UUID_REGEX.test(value)).toBe(false);
        },
    );
});

describe("oneOf", () => {
    const validator = oneOf("buy", "sell");

    it("accepts an allowed value", () => {
        expect(validator("buy")).toBe("buy");
        expect(validator("sell")).toBe("sell");
    });

    it("rejects anything else", () => {
        expect(validator("BUY")).toBeUndefined();
        expect(validator(" buy")).toBeUndefined();
        expect(validator("hold")).toBeUndefined();
        expect(validator(1)).toBeUndefined();
    });
});

describe("profileString", () => {
    it("accepts a valid avatar string", () => {
        expect(profileString("2bcd4a")).toBe("2bcd4a");
    });

    it("rejects invalid avatar strings and non-strings", () => {
        expect(profileString("2bcd4z")).toBeUndefined();
        expect(profileString("")).toBeUndefined();
        expect(profileString(123456)).toBeUndefined();
    });
});

describe("int", () => {
    const validator = int(1, 10);

    it("accepts whole numbers in range, inclusive", () => {
        expect(validator(1)).toBe(1);
        expect(validator(10)).toBe(10);
    });

    it.each([0, 11, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "5", null, undefined])("rejects %j", (value) => {
        expect(validator(value)).toBeUndefined();
    });
});

describe("isoDate", () => {
    it("accepts ISO dates and date-times", () => {
        expect(isoDate("2026-06-01T12:00:00Z")).toEqual(new Date("2026-06-01T12:00:00Z"));
        expect(isoDate("2026-06-01")).toEqual(new Date("2026-06-01"));
    });

    it.each(["", "not a date", "2026-13-01", 1_700_000_000_000, null])("rejects %j", (value) => {
        expect(isoDate(value)).toBeUndefined();
    });

    it("rejects strings longer than 40 characters, even if they parse as a date", () => {
        const long = "Mon, 01 Jun 2026 12:00:00 GMT (Coordinated Universal Time)";
        expect(Number.isNaN(new Date(long).getTime())).toBe(false);
        expect(isoDate(long)).toBeUndefined();
    });
});

describe("nullable", () => {
    const validator = nullable(int(1, 5));

    it("accepts null", () => {
        expect(validator(null)).toBeNull();
    });

    it("otherwise uses the wrapped validator", () => {
        expect(validator(3)).toBe(3);
        expect(validator(9)).toBeUndefined();
        expect(validator(undefined)).toBeUndefined();
    });
});

describe("optional", () => {
    it("marks the validator as optional and keeps its checks", () => {
        const validator = optional(int(1, 5));
        expect(validator.optional).toBe(true);
        expect(validator(3)).toBe(3);
        expect(validator(9)).toBeUndefined();
    });
});

describe("arrayOf", () => {
    const validator = arrayOf(int(1, 5), 1, 3);

    it("accepts arrays within the size limits whose items are all valid", () => {
        expect(validator([1])).toEqual([1]);
        expect(validator([1, 2, 3])).toEqual([1, 2, 3]);
    });

    it("rejects arrays that are too short or too long", () => {
        expect(validator([])).toBeUndefined();
        expect(validator([1, 2, 3, 4])).toBeUndefined();
    });

    it("rejects the whole array if any item is invalid", () => {
        expect(validator([1, 9, 2])).toBeUndefined();
    });

    it("returns the cleaned-up items", () => {
        expect(arrayOf(str(), 1, 2)(["  a ", "b"])).toEqual(["a", "b"]);
    });

    it("rejects non-arrays", () => {
        expect(validator("1,2")).toBeUndefined();
        expect(validator({ 0: 1, length: 1 })).toBeUndefined();
    });
});

describe("commaSeparated", () => {
    const validator = commaSeparated(oneOf("a", "b"), 1, 2);

    it("splits a string into validated items", () => {
        expect(validator("a")).toEqual(["a"]);
        expect(validator("a,b")).toEqual(["a", "b"]);
    });

    it.each(["", "a,", "c", "a,c", "a,b,a"])("rejects %j", (value) => {
        expect(validator(value)).toBeUndefined();
    });

    it("rejects non-strings", () => {
        expect(validator(["a"])).toBeUndefined();
        expect(validator(undefined)).toBeUndefined();
    });
});

describe.each([
    ["obj", obj],
    ["object", object],
])("%s", (_, nested) => {
    const validator = nested({ name: str({ minLength: 1 }), amount: int(1, 10) });

    it("validates a nested object", () => {
        expect(validator({ name: " sword ", amount: 2 })).toEqual({ name: "sword", amount: 2 });
    });

    it("rejects an invalid nested object", () => {
        expect(validator({ name: "sword", amount: 0 })).toBeUndefined();
        expect(validator(null)).toBeUndefined();
        expect(validator("sword")).toBeUndefined();
    });
});
