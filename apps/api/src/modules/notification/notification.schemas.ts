import type { Schema } from "../../validation/validate.js";
import { STRING_PATTERNS, str } from "../../validation/typeValidation.js";

export const dismissNotificationSchema = {
    notificationId: str({ pattern: STRING_PATTERNS.UUID_REGEX }),
} satisfies Schema;
