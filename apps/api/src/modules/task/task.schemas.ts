import type { Schema } from "../../validation/validate.js";
import { arrayOf, int, object, optional, str } from "../../validation/typeValidation.js";
import { TASK } from "../../constants.js";

export const gatherTaskSchema = {
    gatheringGroupId: str(),
    actionIds: arrayOf(str(), 1, TASK.MAX_ACTIONS),
} satisfies Schema;

export const craftTaskSchema = {
    recipeId: str(),
    craftCount: int(1, 1_000_000),
    actionIds: arrayOf(str(), 1, TASK.MAX_ACTIONS),
    inputs: optional(arrayOf(object({ resourceId: str(), rarityId: str() }), 0, 50)),
} satisfies Schema;
