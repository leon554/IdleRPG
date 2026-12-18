import type { Schema } from "../../validation/validate.js";
import { str, STRING_PATTERNS } from "../../validation/typeValidation.js";


export const getAllUserProgressSchema = {
    userId: str({pattern: STRING_PATTERNS.UUID_REGEX}),
} satisfies Schema;
