import type { Schema } from "../../validation/validate.js";
import { int, str, STRING_PATTERNS } from "../../validation/typeValidation.js";

export const buyTicketsSchema = {
    lotteryId: str({ pattern: STRING_PATTERNS.UUID_REGEX }),
    amount: int(1, 1_000_000),
} satisfies Schema;
