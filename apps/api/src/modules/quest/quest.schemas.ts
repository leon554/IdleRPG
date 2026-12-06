import type { Schema } from "../../validation/validate.js";
import { str } from "../../validation/typeValidation.js";

export const claimQuestSchema = {
    questId: str({ maxLength: 64 }),
} satisfies Schema;
