import type { Schema } from "../../validation/validate.js";
import { STRING_PATTERNS, str } from "../../validation/typeValidation.js";

export const dismissNotificationSchema = {
    notificationId: str({ pattern: STRING_PATTERNS.UUID_REGEX }),
} satisfies Schema;

const EXPO_PUSH_TOKEN_REGEX = /^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$/;

export const pushTokenSchema = {
    token: str({ maxLength: 200, pattern: EXPO_PUSH_TOKEN_REGEX }),
} satisfies Schema;
