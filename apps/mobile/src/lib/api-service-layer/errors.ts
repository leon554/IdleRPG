import type { ErrorCode as ApiErrorCode } from "@idlerpg/shared";
import { ApiError } from "./util";

const MESSAGES = {
    internal_error: "Something went wrong on our side.",
    unauthorized: "Your session has expired. Please log in again.",
    invalid_input: "Some of the details sent were invalid.",
    too_many_attempts: "Too many incorrect codes. Request a new code.",
    rate_limited: "You're doing that too fast. Please try again shortly.",

    email_taken: "Email is already in use. Log in instead.",
    username_taken: "That username is taken. Try another one.",
    username_inappropriate: "That username isn't appropriate. Please choose a different one.",
    resend_cooldown: "Please wait before requesting a new code.",
    wrong_code: "That code is incorrect. Try again.",
    code_expired: "That code has expired. Request a new one.",
    invalid_or_expired_code: "That code is wrong or has expired. Check it or request a new one.",
    email_unavailable: "We couldn't send the email right now. Please try again in a moment.",
    invalid_credentials: "Email or password is incorrect.",
    already_verified: "Your email is already verified.",
    wrong_password: "That password is incorrect.",
    email_not_verified: "Verify your email to keep playing.",
    account_banned: "Your account is banned.",
    not_found: "That doesn't exist.",
    user_not_found: "That player couldn't be found.",
    cannot_ban_admin: "Admins can't be banned.",
    user_not_banned: "That player isn't banned.",
    global_effect_not_found: "That effect no longer exists.",

    task_already_active: "You already have an active task.",
    no_active_task: "You have no active task.",
    action_not_found: "One or more of those actions don't exist.",
    gathering_group_not_found: "That gathering spot doesn't exist.",
    recipe_not_found: "That recipe doesn't exist.",
    requirements_not_met: "You don't meet the requirements for this task.",
    invalid_recipe_inputs: "Pick exactly one rarity for each required resource.",
    inventory_not_found: "Your inventory couldn't be found.",
    not_enough_resources: "You don't have enough resources for that many crafts.",
    not_enough_gp_for_rotation: "This rotation costs more gathering points than you have.",
    not_enough_progress_for_task: "This rotation doesn't reach the progress requirement.",
    not_enough_items: "You don't have enough of that item.",
    not_enough_gold: "You don't have enough gold.",
    inventory_full: "Your inventory is full. Sell items to free up space.",
    inventory_space_maxed: "Your inventory is already at its maximum size.",
    duplicate_user: "The same player was listed more than once.",
    negative_gold_amount: "Gold amounts can't be negative.",
    avatar_unchanged: "That's already your avatar.",
    slot_not_found: "That gear slot doesn't exist.",
    equipment_wrong_slot: "That item doesn't fit this slot.",
    slot_locked_by_task: "You can't change gear in this category while a task is running.",
    slot_empty: "Nothing is equipped in that slot.",
    equipment_and_resource_both_null: "Choose an item to list.",
    equipment_and_resource_both_not_null: "A listing can only be for one item.",
    listing_not_found: "That listing no longer exists.",
    listing_does_not_have_enough_items: "That listing doesn't have that many left.",
    cannot_fill_own_listing: "You can't buy from or sell to your own listing.",
    listing_not_active: "That listing has already been filled, cancelled or has expired.",
    target_user_not_found: "No player has that username.",
    cannot_target_self: "You can't make a private offer to yourself.",
    item_not_found: "That item doesn't exist.",
    swap_same_item: "Pick a different rarity to convert into.",
    not_enough_buyers: "There aren't enough buy orders to sell that many.",
    not_enough_sellers: "There aren't any sell orders you can afford for that item.",
    swap_below_minimum: "The market changed. Check the new amount and try again.",
    quest_not_found: "That quest doesn't exist.",
    quest_locked: "You haven't unlocked that quest yet.",
    quest_not_complete: "Finish every step before claiming the rewards.",
    quest_already_claimed: "You've already claimed these rewards.",
    lottery_not_found: "That lottery doesn't exist.",
    lottery_closed: "This lottery is no longer selling tickets.",
    ticket_limit_reached: "You can't hold that many tickets in this lottery.",
} as const satisfies Record<ApiErrorCode, string>;

export type ErrorCode = ApiErrorCode | "network_error" | "timeout";

const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;

const formatWait = (seconds: number) =>
    seconds < 60 ? plural(seconds, "second") : plural(Math.ceil(seconds / 60), "minute");

function rateLimitedMessage(e: ApiError): string {
    const retryAfter = e.body.retryAfter;
    if (typeof retryAfter !== "number" || retryAfter <= 0) return MESSAGES.rate_limited;
    return `You're doing that too fast. Try again in ${formatWait(Math.ceil(retryAfter))}.`;
}

const REQUEST_REF_LENGTH = 8;

function withRequestRef(message: string, e: ApiError): string {
    const requestId = e.body.requestId;
    if (e.status < 500 || typeof requestId !== "string") return message;
    return `${message} (ref ${requestId.slice(0, REQUEST_REF_LENGTH)})`;
}

export function errorMessage(e: unknown): string {
    if (e instanceof ApiError) {
        if (e.code === "rate_limited") return rateLimitedMessage(e);
        const known = (MESSAGES as Record<string, string>)[e.code];
        return withRequestRef(known ?? (e.status >= 500 ? MESSAGES.internal_error : "Something went wrong."), e);
    }
    return "Something went wrong.";
}

export const isApiError = (e: unknown, code?: ErrorCode): e is ApiError =>
    e instanceof ApiError && (code === undefined || e.code === code);
export function isRetryableError(e: unknown): boolean {
    if (!(e instanceof ApiError)) return true;
    return e.status === 0 || e.status === 408 || e.status === 429 || e.status >= 500;
}

export function retryAfterMs(e: unknown): number {
    if (!(e instanceof ApiError)) return 0;
    const retryAfter = e.body.retryAfter;
    return typeof retryAfter === "number" && retryAfter > 0 ? Math.ceil(retryAfter * 1000) : 0;
}
