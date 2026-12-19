import { ApiError } from "./client";

const MESSAGES: Record<string, string> = {
    network_error: "Can't reach the API.",
    invalid_credentials: "Email or password is incorrect.",
    rate_limited: "Too many requests. Try again shortly.",
    unauthorized: "Your session has expired. Log in again.",
    not_found: "This account doesn't have admin access.",
    user_not_found: "That player couldn't be found.",
    item_not_found: "That item couldn't be found.",
    cannot_ban_admin: "Admins can't be banned.",
    user_not_banned: "That player isn't banned.",
    global_effect_not_found: "That effect no longer exists.",
    invalid_input: "Some of the details were invalid.",
    email_not_verified: "Verify this account's email in the game first.",
    account_banned: "This account is banned.",
};

const GENERIC_MESSAGE = "Something went wrong.";
const SERVER_MESSAGE = "Something went wrong on the server.";

const REQUEST_REF_LENGTH = 8;

function withRequestRef(message: string, error: ApiError): string {
    if (error.status < 500 || !error.requestId) return message;
    return `${message} (ref ${error.requestId.slice(0, REQUEST_REF_LENGTH)})`;
}

export function errorMessage(error: unknown): string {
    if (!(error instanceof ApiError)) return GENERIC_MESSAGE;
    return withRequestRef(MESSAGES[error.code] ?? (error.status >= 500 ? SERVER_MESSAGE : GENERIC_MESSAGE), error);
}
