import {type QuestRequirmentStepDef, QUESTS, type QuestCounters, type QuestEvent, type QuestId, type QuestProgress, type CategoryId, QuestUtils, type APIGetQuestReturn, type QuestRow } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { lockUser } from "../../db/helpers.js";
import { badRequest, conflict, notFound } from "../../http/errors.js";
import type { Connection } from "../../types/db.js";
import * as inventoryService from "../inventory/inventory.service.js";
import * as questRepo from "./quest.repository.js";
import * as progressService from "../progress/progress.service.js"
import type {Quest } from "@idlerpg/shared/src/gameData/quests.js";
import type { DrizzleQuest } from "./quest.types.js";

const toQuestRow = (quest: DrizzleQuest): QuestRow => ({
    ...quest,
    startedAt: quest.startedAt.toISOString(),
    completedAt: quest.completedAt?.toISOString() ?? null,
    claimedAt: quest.claimedAt?.toISOString() ?? null,
});

export async function recordEvents(userId: string, events: QuestEvent[], conn: Connection = db) {
    const actions = QuestUtils.parseQuestWriteEvents(events)

    const parsedActions: QuestCounters = {}
    actions.filter(a => a.action == "wrtie").forEach(a => parsedActions[a.key] = (parsedActions[a.key] ?? 0) + a.amount)
    if(Object.entries(parsedActions).length == 0) return 

    await questRepo.incrementUserStats(userId, parsedActions, conn)
}

export async function claimQuest(userId: string, questId: string, conn: Connection = db) {
    return db.transaction(async (tx) => {
        const quest = await questRepo.getQuest(userId, questId, tx)
        if(!quest) throw notFound("action_not_found")

        const userProgress = await getUserProgress(userId, null, tx)
        const staticQuest = QUESTS[quest.questId as keyof typeof QUESTS]

        const completed = QuestUtils.objectivesMet(
            staticQuest.steps.map(s => s.objective), 
            userProgress,
            quest.questStartProgress
        )

        if(!completed) throw notFound("action_not_found")

        await questRepo.markQuestsClaimed(userId, [quest], tx)

        for(let i = 0; i < staticQuest.rewards.length; i++){
            const reward = staticQuest.rewards[i]
            if(reward.type == "gold"){
                await inventoryService.addGold(userId, reward.amount, tx)
            }
            if(reward.type == "equipment"){
                await inventoryService.addEquipment(userId, [{equipmentId: reward.equipmentId, rarityId: reward.rarityId, amount: reward.amount}], tx)
            }
            if(reward.type == "resource"){
                await inventoryService.addResources(userId, [{resourceId: reward.resourceId, rarityId: reward.rarityId, amount: reward.amount}], tx)
            }
            if(reward.type == "xp"){
                await progressService.addXp(userId, reward.categoryId, reward.amount, tx)
            }
        }
    });
}


export async function getQuests(userId: string, conn: Connection = db): Promise<APIGetQuestReturn> {
    const quests = (await questRepo.getQuests(userId, conn)).filter(q => Object.hasOwn(QUESTS, q.questId))
    const userProgress = await getUserProgress(userId, quests, conn)
    const newQuests = await checkAndAddNewQuests(userId, quests, userProgress, conn)

    const completedQuests = quests
        .filter(q => !q.completedAt)
        .filter(q => QuestUtils.objectivesMet(
            QUESTS[q.questId as keyof typeof QUESTS].steps.map(s => s.objective),
            userProgress,
            q.questStartProgress
        ))
    if(completedQuests){
        await questRepo.markQuestsCompleted(userId, completedQuests, conn)
    }
    
    return {
        quests: [...quests, ...newQuests].filter(q => q.claimedAt == null).map(toQuestRow),
        userProgress
    }
}


async function checkAndAddNewQuests(userId: string, unlockedQuests: DrizzleQuest[], userProgress: QuestCounters, conn: Connection = db): Promise<DrizzleQuest[]> {
    const prevUnlockedQuestsSet = new Set(unlockedQuests.map(q => q.questId))
    const potentialQuests = Object.entries(QUESTS).filter(q => !prevUnlockedQuestsSet.has(q[0])).map(q => q[1]) as Quest[]

    const newlyUnlockedQuests = potentialQuests.filter(q => QuestUtils.requirmentsMet((q.requirments ?? []).map(q => q.requirment), userProgress))
    if(newlyUnlockedQuests.length == 0) return []

    return await questRepo.addQuests(userId, newlyUnlockedQuests.map(q => q.id), userProgress, conn)
    
}

async function getUserProgress(userId: string, prevUnlcokedQuests: DrizzleQuest[] | null, conn: Connection = db): Promise<QuestCounters> {
    const UnlcokedQuests = prevUnlcokedQuests ?? await questRepo.getQuests(userId, conn)
    const userProgress = await questRepo.getUserStats(userId, conn)

    const progress: QuestCounters = userProgress?.progress ?? {}
    const xpProgress = await progressService.getAllCategoryProgress(userId, conn)
    
    xpProgress.forEach(p => progress[QuestUtils.generateQuestEventKey({type: "xp", categoryId: p.categoryId as CategoryId, amount: p.xp})] = p.xp)
    UnlcokedQuests.filter(q => q.claimedAt != null).forEach(q => progress[QuestUtils.generateQuestEventKey({type: "quest", questId: q.questId as QuestId, amount: 1})] = 1)

    return progress
}

