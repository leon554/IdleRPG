export const ERROR_CODES = [
  "internal_error",
  "unauthorized",
  "invalid_input",
  "too_many_attempts",
  "rate_limited",

  "email_taken",
  "resend_cooldown",
  "wrong_code",
  "code_expired",
  "invalid_credentials",
  "already_verified",
  "wrong_password",

  "task_already_active",
  "no_active_task",
  "action_not_found",
  "gathering_group_not_found",
  "recipe_not_found",
  "requirements_not_met",
  "invalid_recipe_inputs",
  "inventory_not_found",
  "not_enough_resources",
  "not_enough_gp_for_rotation",
  "not_enough_progress_for_task",
  "not_enough_items",
  "not_enough_gold",
  "inventory_full",

  "slot_not_found",
  "equipment_wrong_slot",
  "slot_locked_by_task",
  "slot_empty",

  "equipment_and_resource_both_null",
  "equipment_and_resource_both_not_null",
  "listing_not_found",
  "listing_does_not_have_enough_items",
  "cannot_fill_own_listing",
  "listing_not_active",
  "item_not_found",

  "quest_not_found",
  "quest_not_complete",
  "quest_already_claimed",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];
