import { calculateCraftXp, calculateXp, EffectApplier, craftingRarityOdds, gatheringRarityOdds, rollRarity, type Action, type ActiveTask, type CategoryStats, type ClaimedItem, type ClaimData, type QuestEvent, type Rarity, type Resource, type TaskTarget } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { withTransaction } from "../../db/transaction.js";
import { getLogger } from "../../logging/requestContext.js";
import { isUniqueViolation, lockUser } from "../../db/helpers.js";
import type { Connection } from "../../types/db.js";
import { badRequest, conflict, forbidden, notFound } from "../../http/errors.js";
import * as statsService from "../stats/stats.service.js";
import * as inventoryService from "../inventory/inventory.service.js";
import * as progressService from "../progress/progress.service.js";
import * as notificationService from "../notification/notification.service.js";
import * as questService from "../quest/quest.service.js";
import * as taskRepo from "./task.repository.js";
import * as catelogRepo from "../catalog/catalog.repository.js"
import { TASK } from "../../constants.js";
import type { CraftTarget, RequiredResource, TaskRequirements } from "./task.types.js";

type RotationAction = Pick<Action, "progressMultiplier" | "qualityMultiplier" | "yieldMultiplier" | "gatheringPointCost">;

export async function createTask(userId: string, target: TaskTarget, actionIds: string[]) {
    let outcome;
    try {
        outcome = await withTransaction(async (tx) => {
            await lockUser(userId, tx);
            const current = await taskRepo.findTaskByUserForUpdate(userId, tx);
            const claim = current ? await claimLockedTask(userId, current, tx) : null;

            const space = await inventoryService.getSpace(userId, tx);
            if (space.used >= space.max) return { refused: { ...space, claim } };

            const rotation = await loadRotation(actionIds, tx);

            const requirements = await findTaskRequirements(target, tx);
            await assertPlayerMeetsRequirements(userId, requirements, tx);

            await assertRotationIsValid(userId, await findRotationTarget(target, tx), rotation);

            const taskTarget = target.type === "craft"
                ? { ...target, craftCount: await affordableCraftCount(userId, target, tx) }
                : target;

            if (current) await taskRepo.deleteTaskByUser(userId, tx);

            const categoryId = await getCategoryIdFromTask(target, tx)
            const effects = await statsService.getCurrentEffectiveEffectsForCategory(userId, categoryId, tx)

            const baseCycleMs = cycleLengthMs(rotation);
            const created = await taskRepo.insertTask(userId, taskTarget, baseCycleMs, EffectApplier.applyCycleSpeedBoost(baseCycleMs, effects), tx);
            await taskRepo.insertTaskActions(created.id, actionIds, tx);

            const inputs = target.type === "craft" ? target.inputs : [];
            await taskRepo.insertTaskRecipeInputs(created.id, inputs, tx);

            return { created: { ...created, actionIds, inputs, claim } };
        });
    } catch (err) {
        if (isUniqueViolation(err, "task_userId_unique")) throw conflict("task_already_active");
        throw err;
    }

    if ("refused" in outcome) throw conflict("inventory_full", outcome.refused);
    return outcome.created;
}

async function getCategoryIdFromTask(task: TaskTarget, conn: Connection = db){
    if(task.type == "craft"){
        const recipe = await taskRepo.findRecipe(task.recipeId)
        if(!recipe) throw notFound("recipe_not_found")
        return recipe.categoryId
    }else{
        const gg = await catelogRepo.findGatheringGroup(task.gatheringGroupId)
        if(!gg) throw notFound("gathering_group_not_found")
        return gg.categoryId
    }
}

export async function getActiveTask(userId: string): Promise<ActiveTask> {
    const activeTask = await findActiveTask(userId);
    if (!activeTask) throw notFound("no_active_task");
    return activeTask;
}

export async function findActiveTask(userId: string): Promise<ActiveTask | null> {
    const activeTask = await taskRepo.findTaskByUser(userId);
    if (!activeTask) return null;

    const { gatheringGroupId, recipeId, ...rest } = activeTask;
    const categoryId = await taskRepo.findTaskCategoryId(userId);
    if (!categoryId) throw notFound(recipeId !== null ? "recipe_not_found" : "gathering_group_not_found");
    const base = { ...rest, categoryId, actions: await taskRepo.findTaskActions(activeTask.id) };

    if (recipeId !== null) {
        const [recipe, requiredResources, inputs] = await Promise.all([
            taskRepo.findRecipe(recipeId),
            taskRepo.findRequiredResourcesWithNames(recipeId),
            taskRepo.findTaskRecipeInputs(activeTask.id),
        ]);
        if (!recipe) throw notFound("recipe_not_found");

        return { taskType: "crafting", ...base, gatheringGroupId: null, recipeId, recipe, requiredResources, inputs };
    }

    return { taskType: "gathering", ...base, gatheringGroupId: gatheringGroupId!, recipeId: null };
}


export async function getActiveTaskCategoryId(userId: string, conn: Connection = db): Promise<string | null> {
    return taskRepo.findTaskCategoryId(userId, conn);
}

export async function claimTask(userId: string): Promise<ClaimData> {
    return withTransaction(async (tx) => {
        const task = await taskRepo.findTaskByUserForUpdate(userId, tx);
        if (!task) throw notFound("no_active_task");
        return claimLockedTask(userId, task, tx);
    });
}

type LockedTask = NonNullable<Awaited<ReturnType<typeof taskRepo.findTaskByUserForUpdate>>>;

type Payout = Omit<ClaimData, "overCapacity">;

type ClaimTiming = Awaited<ReturnType<typeof claimTiming>>;

async function claimLockedTask(userId: string, task: LockedTask, tx: Connection): Promise<ClaimData> {
    const timing = await claimTiming(userId, task, tx);
    const payout = timing.cycles === 0
        ? await skipEmptyClaim(task, timing, tx)
        : task.gatheringGroupId !== null
            ? await claimGatherTask(userId, task, task.gatheringGroupId, timing, tx)
            : await claimCraftTask(userId, task, timing, tx);
    await questService.unlockQuests(userId, tx);

    const { used, max } = await inventoryService.getSpace(userId, tx);
    if (used > max) {
        if (!payout.taskEnded) await taskRepo.deleteTaskByUser(userId, tx);
        return { ...payout, taskEnded: true, overCapacity: true };
    }
    return { ...payout, overCapacity: false };
}

async function claimTiming(userId: string, task: LockedTask, tx: Connection) {
    const categoryId = await taskRepo.findTaskCategoryId(userId, tx);
    if (!categoryId) throw notFound(task.recipeId !== null ? "recipe_not_found" : "gathering_group_not_found");

    const effects = await statsService.getCurrentEffectiveEffectsForCategory(userId, categoryId, tx, task.lastClaimedAt);
    const currentEffects = await statsService.getCurrentEffectiveEffectsForCategory(userId, categoryId, tx);
    const cycleMs = EffectApplier.applyCycleSpeedBoost(task.baseCycleMs, effects);
    const nextCycleMs = EffectApplier.applyCycleSpeedBoost(task.baseCycleMs, currentEffects);

    const claimTime = Math.min(Date.now() - task.lastClaimedAt.getTime(), TASK.MAX_AWAY_TIME_MS);
    const cycles = Math.floor(claimTime / cycleMs);
    const claimedUntil = new Date(task.lastClaimedAt.getTime() + cycles * cycleMs);
    const nextCycleAt = new Date(claimedUntil.getTime() + nextCycleMs);
    return { effects, cycles, claimedUntil, nextCycleAt, nextCycleMs };
}

async function skipEmptyClaim(task: LockedTask, { nextCycleAt, nextCycleMs }: ClaimTiming, tx: Connection): Promise<Payout> {
    if (nextCycleMs !== task.cycleMs) await taskRepo.updateTaskCycleMs(task.id, nextCycleMs, tx);
    return { cyclesClaimed: 0, successfulCycles: 0, items: [], nextCycleAt, taskEnded: false, xp: 0 };
}

async function claimGatherTask(userId: string, task: LockedTask, gatheringGroupId: string, timing: ClaimTiming, tx: Connection): Promise<Payout> {
    await inventoryService.getOrCreateInventoryId(userId, tx);

    const { effects, cycles, claimedUntil, nextCycleAt, nextCycleMs } = timing;

    const group = await taskRepo.findGatheringGroupWithMainResource(gatheringGroupId, tx);
    const secondaryResources = await taskRepo.findGatheringGroupSecondaryResources(gatheringGroupId, tx);
    const actions = await taskRepo.findTaskActions(task.id, tx);
    const rarities = await taskRepo.findAllRarities(tx);
    const statsPerCategory = await statsService.getStatsPerCategory(userId);

    if (!group?.mainResource) throw notFound("gathering_group_not_found");

    const mainResource = group.mainResource;
    const xpRate = await taskRepo.findCategoryXpRate(mainResource.categoryId, tx);
    const rotation = calculateRotation(actions, statsPerCategory[mainResource.categoryId]);
    const succeeded = rotation.progress >= mainResource.progressRequirement;
    const successfulCycles = succeeded ? cycles : 0;

    const rarityOdds = gatheringRarityOdds(rarities, { quality: rotation.quality, requirement: mainResource.qualityRequirement });
    const rarityById = new Map(rarities.map((r) => [r.id, r]));
    const rollGatheredRarity = () => rarityById.get(rollRarity(rarityOdds))!;

    const amountPerCycle = mainAmountPerCycle(Math.min(rotation.yield, mainResource.yieldRequirement), mainResource.yieldRequirement);

    const loot = new LootTally();
    let baseXp = 0;
    for (let i = 0; i < successfulCycles; i++) {
        const mainRarity = rollGatheredRarity();
        loot.add(mainResource, mainRarity, EffectApplier.applyYieldBoost(amountPerCycle, effects));
        baseXp += calculateXp(xpRate, mainResource.tier, mainRarity.tier);

        for (const secondary of secondaryResources) {
            if (Math.random() < EffectApplier.applySDBoost(secondary.dropChance, effects)) {
                loot.add(secondary.resource, rollGatheredRarity(), 1);
            }
        }
    }
    const xpEarned = EffectApplier.applyXpBoost(baseXp, effects);

    await inventoryService.addResources(userId, loot.stacks(), tx);
    await questService.recordEvents(userId, loot.events(), tx);
    await taskRepo.updateTaskAfterClaim(task.id, claimedUntil, task.completedCount + successfulCycles, nextCycleMs, tx);
    await progressService.addXp(userId, mainResource.categoryId, xpEarned, tx);

    const items: ClaimedItem[] = loot.entries().map(({ resource, rarity, amount }) => ({
        type: "resource",
        resource,
        rarity: rarityById.get(rarity.id)!,
        amount,
    }));

    return { cyclesClaimed: cycles, successfulCycles, items, nextCycleAt, taskEnded: false, xp: xpEarned };
}

async function claimCraftTask(userId: string, task: LockedTask, timing: ClaimTiming, tx: Connection): Promise<Payout> {
    const { effects, cycles, claimedUntil, nextCycleAt, nextCycleMs } = timing;

    const recipe = task.recipeId ? await taskRepo.findRecipe(task.recipeId, tx) : null;
    if (!recipe) throw notFound("recipe_not_found");

    const required = await taskRepo.findRequiredResourcesForRecipe(recipe.id, tx);
    const inputs = await taskRepo.findTaskRecipeInputs(task.id, tx);
    const actions = await taskRepo.findTaskActions(task.id, tx);
    const rarities = await taskRepo.findAllRarities(tx);
    const output = await findRecipeOutput(recipe, tx);
    const stats = (await statsService.getStatsPerCategory(userId))[recipe.categoryId];
    const xpRate = await taskRepo.findCategoryXpRate(recipe.categoryId, tx);

    const rotation = calculateRotation(actions, stats);
    const succeeded = rotation.progress >= recipe.progressRequirement;

    const inputRarityByResource = new Map(inputs.map((i) => [i.resourceId, i.rarityId]));
    const owned = required.length > 0
        ? await inventoryService.getOwnedResources(userId, required.map((r) => r.resourceId), tx)
        : [];
    const affordable = Math.min(...required.map((r) => {
        const rarityId = inputRarityByResource.get(r.resourceId);
        const have = owned.find((o) => o.resourceId === r.resourceId && o.rarityId === rarityId)?.quantity ?? 0;
        return Math.floor(have / r.amount);
    }));

    const craftsLeft = (task.craftCount ?? 0) - task.completedCount;
    const crafts = succeeded ? Math.min(cycles, craftsLeft, affordable) : 0;

    await inventoryService.takeResources(userId, required.map((r) => ({
        resourceId: r.resourceId,
        rarityId: inputRarityByResource.get(r.resourceId)!,
        amount: r.amount * crafts,
    })), tx);

    const rarityById = new Map(rarities.map((r) => [r.id, r]));
    const rarityOdds = craftingRarityOdds(rarities, {
        quality: rotation.quality,
        requirement: recipe.qualityRequirement,
        inputs: required.map((r) => ({ rarityId: inputRarityByResource.get(r.resourceId)!, amount: r.amount })),
        allowedRarityIds: output.rarityIds ? [...output.rarityIds] : undefined,
    });

    const craftedByRarity = new Map<string, { craftCount: number; amount: number }>();
    for (let i = 0; i < crafts; i++) {
        const rarityId = rollRarity(rarityOdds);
        const crafted = craftedByRarity.get(rarityId) ?? { craftCount: 0, amount: 0 };
        crafted.craftCount += 1;
        crafted.amount += EffectApplier.applyYieldBoost(recipe.outputQuantity, effects);
        craftedByRarity.set(rarityId, crafted);
    }

    const made = [...craftedByRarity].map(([rarityId, crafted]) => ({ rarityId, ...crafted }));
    if (output.type === "equipment") {
        await inventoryService.addEquipment(userId, made.map(({ rarityId, amount }) => ({ equipmentId: output.item.id, rarityId, amount })), tx);
    } else {
        await inventoryService.addResources(userId, made.map(({ rarityId, amount }) => ({ resourceId: output.item.id, rarityId, amount })), tx);
    }

    await questService.recordEvents(userId, made.map(m => {
        if(output.type == "equipment"){
            return {type: "craft", itemType: "equipment", equipmentId: output.item.id, amount: m.amount, rarityId: m.rarityId} as QuestEvent
        }else{
            return {type: "craft", itemType: "resource", resourceId: output.item.id, amount: m.amount, rarityId: m.rarityId} as QuestEvent
        }
    }), tx);

    const inputsPerCraft = required.reduce((sum, r) => sum + r.amount, 0);
    const xpEarned = EffectApplier.applyXpBoost(made.reduce((sum, { rarityId, craftCount }) =>
        sum + calculateCraftXp(xpRate, recipe.tier, inputsPerCraft, rarityById.get(rarityId)!.tier, craftCount), 0), effects);
    await progressService.addXp(userId, recipe.categoryId, xpEarned, tx);

    const completedCount = task.completedCount + crafts;
    const taskEnded = completedCount >= (task.craftCount ?? 0) || affordable - crafts < 1;

    if (taskEnded) await taskRepo.deleteTaskByUser(userId, tx);
    else await taskRepo.updateTaskAfterClaim(task.id, claimedUntil, completedCount, nextCycleMs, tx);

    const items: ClaimedItem[] = made.map(({ rarityId, amount }) => output.type === "equipment"
        ? { type: "equipment", equipment: output.item, rarity: rarityById.get(rarityId)!, amount }
        : { type: "resource", resource: output.item, rarity: rarityById.get(rarityId)!, amount });

    return { cyclesClaimed: cycles, successfulCycles: crafts, items, nextCycleAt, taskEnded, xp: xpEarned};
}

type Recipe = NonNullable<Awaited<ReturnType<typeof taskRepo.findRecipe>>>;

async function findRecipeOutput(recipe: Recipe, tx: Connection) {
    if (recipe.outputEquipmentId !== null) {
        const item = await taskRepo.findEquipment(recipe.outputEquipmentId, tx);
        if (!item) throw notFound("recipe_not_found");
        const rarityIds = new Set(await taskRepo.findEquipmentRarityIds(recipe.outputEquipmentId, tx));
        return { type: "equipment" as const, item, rarityIds: rarityIds.size > 0 ? rarityIds : null };
    }

    const item = recipe.outputResourceId ? await taskRepo.findResource(recipe.outputResourceId, tx) : null;
    if (!item) throw notFound("recipe_not_found");
    return { type: "resource" as const, item, rarityIds: null };
}

export async function stopTask(userId: string): Promise<ClaimData | null> {
    return withTransaction(async (tx) => {
        const task = await taskRepo.findTaskByUserForUpdate(userId, tx);
        if (!task) throw notFound("no_active_task");

        const claim = await claimLockedTask(userId, task, tx);

        await taskRepo.deleteTaskByUser(userId, tx);
        return claim;
    });
}

export async function expireOverdueTasks(): Promise<number> {
    const lastClaimedBefore = new Date(Date.now() - TASK.MAX_AWAY_TIME_MS);
    const userIds = await taskRepo.findOverdueTaskUserIds(lastClaimedBefore, TASK.EXPIRE_OVERDUE_BATCH_SIZE);

    let expired = 0;
    for (const userId of userIds) {
        try {
            if (await expireTask(userId, lastClaimedBefore)) expired++;
        } catch (err) {
            getLogger().error({ userId, err }, "task expiry failed");
        }
    }
    return expired;
}

async function expireTask(userId: string, lastClaimedBefore: Date): Promise<boolean> {
    return withTransaction(async (tx) => {
        const task = await taskRepo.findTaskByUserForUpdate(userId, tx);
        if (!task || task.lastClaimedAt > lastClaimedBefore) return false;

        const payout = await claimLockedTask(userId, task, tx);
        await taskRepo.deleteTaskByUser(userId, tx);
        await notificationService.notify(userId, "task_expired", payout, tx);
        return true;
    });
}

export async function finishCompletedCrafts(): Promise<number> {
    const finishedBefore = new Date(Date.now() - TASK.FINISH_CRAFTS_GRACE_MS);
    const userIds = await taskRepo.findFinishedCraftUserIds(finishedBefore, TASK.FINISH_CRAFTS_BATCH_SIZE);

    let finished = 0;
    for (const userId of userIds) {
        try {
            if (await finishCraft(userId, finishedBefore)) finished++;
        } catch (err) {
            getLogger().error({ userId, err }, "craft finish failed");
        }
    }
    return finished;
}

async function finishCraft(userId: string, finishedBefore: Date): Promise<boolean> {
    return withTransaction(async (tx) => {
        const task = await taskRepo.findTaskByUserForUpdate(userId, tx);
        if (!task?.recipeId || task.craftCount === null || task.lastClaimedAt > finishedBefore) return false;

        const { cycles } = await claimTiming(userId, task, tx);
        if (cycles < task.craftCount - task.completedCount) return false;

        const recipe = await taskRepo.findRecipe(task.recipeId, tx);
        if (!recipe) throw notFound("recipe_not_found");

        const payout = await claimLockedTask(userId, task, tx);
        if (!payout.taskEnded) return false;

        await notificationService.notify(userId, "craft_finished", {
            ...payout,
            recipeName: recipe.name,
            completedCount: task.completedCount + payout.successfulCycles,
            craftCount: task.craftCount,
        }, tx);
        return true;
    });
}

async function loadRotation(actionIds: string[], conn: Connection): Promise<Action[]> {
    const found = await taskRepo.findActionsByIds(actionIds, conn);
    const byId = new Map(found.map((a) => [a.id, a]));
    if (byId.size !== new Set(actionIds).size) throw badRequest("action_not_found");
    return actionIds.map((id) => byId.get(id)!);
}


type RotationTarget = { categoryId: string; progressRequirement: number };

async function findRotationTarget(target: TaskTarget, conn: Connection): Promise<RotationTarget> {
    if (target.type === "gather") {
        const group = await taskRepo.findGatheringGroupWithMainResource(target.gatheringGroupId, conn);
        if (!group?.mainResource) throw notFound("gathering_group_not_found");
        return group.mainResource;
    }

    const recipe = await taskRepo.findRecipe(target.recipeId, conn);
    if (!recipe) throw notFound("recipe_not_found");
    return recipe;
}

async function assertRotationIsValid(userId: string, target: RotationTarget, rotation: Action[]) {
    const stats = (await statsService.getStatsPerCategory(userId))[target.categoryId];
    const totals = calculateRotation(rotation, stats);

    if (totals.gpUsed > (stats?.gatheringPoints ?? 0)) throw badRequest("not_enough_gp_for_rotation");
    if (totals.progress < target.progressRequirement) throw badRequest("not_enough_progress_for_task");
}

async function findTaskRequirements(target: TaskTarget, conn: Connection): Promise<TaskRequirements> {
    if (target.type === "gather") {
        const group = await taskRepo.findGatheringGroupRequirements(target.gatheringGroupId, conn);
        if (!group) throw notFound("gathering_group_not_found");
        return group;
    }

    const recipe = await taskRepo.findRecipeRequirements(target.recipeId, conn);
    if (!recipe) throw notFound("recipe_not_found");
    return { ...recipe, xpRequirement: 0 };
}

async function assertPlayerMeetsRequirements(userId: string, requirements: TaskRequirements, conn: Connection) {
    const { level, xp } = await progressService.getCategoryProgress(userId, requirements.categoryId, conn);

    if (level < requirements.levelRequirement || xp < requirements.xpRequirement) {
        throw forbidden("requirements_not_met");
    }
}

function assertValidRecipeInputs(required: RequiredResource[], target: CraftTarget): Map<string, string> {
    const rarityByResource = new Map(target.inputs.map((i) => [i.resourceId, i.rarityId]));

    const inputsMatch =
        rarityByResource.size === target.inputs.length &&
        rarityByResource.size === required.length &&
        required.every((r) => rarityByResource.has(r.resourceId));

    if (!inputsMatch) throw badRequest("invalid_recipe_inputs");
    return rarityByResource;
}

async function affordableCraftCount(userId: string, target: CraftTarget, conn: Connection): Promise<number> {
    const required = await taskRepo.findRequiredResourcesForRecipe(target.recipeId, conn);
    const rarityByResource = assertValidRecipeInputs(required, target);
    if (required.length === 0) return target.craftCount;

    const owned = await inventoryService.getOwnedResources(userId, required.map((r) => r.resourceId), conn);

    let craftCount = target.craftCount;
    for (const resource of required) {
        const rarityId = rarityByResource.get(resource.resourceId)!;
        const have = owned.find((o) => o.resourceId === resource.resourceId && o.rarityId === rarityId)?.quantity ?? 0;

        if (have < resource.amount) {
            throw badRequest("not_enough_resources", { resourceId: resource.resourceId, rarityId, have, needed: resource.amount * target.craftCount });
        }
        craftCount = Math.min(craftCount, Math.floor(have / resource.amount));
    }
    return craftCount;
}

function calculateRotation(actions: RotationAction[], stats: CategoryStats | undefined) {
    const total = { progress: 0, quality: 0, yield: 0, gpUsed: 0 };
    if (!stats) return total;

    for (const action of actions) {
        total.progress += action.progressMultiplier * stats.progress;
        total.quality += action.qualityMultiplier * stats.quality;
        total.yield += action.yieldMultiplier * stats.yield;
        total.gpUsed += action.gatheringPointCost;
    }
    return total;
}

function cycleLengthMs(rotation: Pick<Action, "delaySeconds">[]): number {
    const seconds = rotation.reduce<number>((sum, a) => sum + a.delaySeconds, TASK.BASE_CYCLE_SECONDS);
    return Math.round(seconds * 1000);
}

function mainAmountPerCycle(rotationYield: number, yieldRequirement: number) {
    if (yieldRequirement <= 0) return 1;
    return Math.max(1, Math.floor(rotationYield / yieldRequirement / 0.25));
}


class LootTally {
    private readonly byKey = new Map<string, { resource: Resource; rarity: Rarity; amount: number }>();

    add(resource: Resource, rarity: Rarity, amount: number) {
        const key = `${resource.id}:${rarity.id}`;
        const entry = this.byKey.get(key);
        if (entry) entry.amount += amount;
        else this.byKey.set(key, { resource, rarity, amount });
    }

    entries() {
        return [...this.byKey.values()];
    }

    stacks() {
        return this.entries().map(({ resource, rarity, amount }) => ({ resourceId: resource.id, rarityId: rarity.id, amount }));
    }

    events(): QuestEvent[]{
        return this.stacks().map(({ resourceId, rarityId, amount }) => ({ type: "gather", resourceId, rarityId, amount } as QuestEvent))
    }
}
