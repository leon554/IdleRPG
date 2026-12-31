import { QUESTS, isQuestId, type QuestCounters, type QuestEvent, type QuestId, type CategoryId, QuestUtils, type APIGetQuestReturn, type QuestRow, type QuestDef } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { withTransaction } from "../../db/transaction.js";
import { badRequest, conflict, forbidden, notFound } from "../../http/errors.js";
import type { Connection } from "../../types/db.js";
import * as inventoryService from "../inventory/inventory.service.js";
import * as questRepo from "./quest.repository.js";
import * as progressService from "../progress/progress.service.js"
import * as notificationService from "../notification/notification.service.js";
import type { DrizzleQuest } from "./quest.types.js";

type KnownQuest = DrizzleQuest & { questId: QuestId };

const isKnownQuest = (quest: DrizzleQuest): quest is KnownQuest => isQuestId(quest.questId);

const toQuestRow = (quest: KnownQuest): QuestRow => ({
    ...quest,
    startedAt: quest.startedAt.toISOString(),
    claimedAt: quest.claimedAt?.toISOString() ?? null,
});

export async function recordEvents(userId: string, events: QuestEvent[], conn: Connection = db) {
    const actions = QuestUtils.parseQuestWriteEvents(events)

    const parsedActions: QuestCounters = {}
    actions.filter(a => a.action == "write").forEach(a => parsedActions[a.key] = (parsedActions[a.key] ?? 0) + a.amount)
    if(Object.entries(parsedActions).length == 0) return 

    await questRepo.incrementUserStats(userId, parsedActions, conn)
}

export async function claimQuest(userId: string, questId: string, conn: Connection = db) {
    return withTransaction(async (tx) => {
        if(!isQuestId(questId)) throw notFound("quest_not_found", { questId })

        const quest = await questRepo.getQuest(userId, questId, tx)
        if(!quest) throw forbidden("quest_locked", { questId })
        if(quest.claimedAt) throw conflict("quest_already_claimed", { questId })

        const userProgress = await getUserProgress(userId, null, tx)
        const staticQuest: QuestDef = QUESTS[questId]

        const completed = QuestUtils.objectivesMet(
            staticQuest.steps.map(s => s.objective), 
            userProgress,
            quest.questStartProgress
        )

        if(!completed) throw badRequest("quest_not_complete", { questId })

        const claimed = await questRepo.markQuestsClaimed(userId, [quest], tx)
        if(claimed.length === 0) throw conflict("quest_already_claimed", { questId })

        for(let i = 0; i < staticQuest.rewards.length; i++){
            const reward = staticQuest.rewards[i]
            if(reward.type == "gold"){
                await inventoryService.addGold(userId, reward.amount, { type: "quest-reward", refId: quest.questId }, tx)
            }
            if(reward.type == "equipment"){
                await inventoryService.assertRoomFor(userId, "equipment", reward.equipmentId, tx)
                await inventoryService.addEquipment(userId, [{equipmentId: reward.equipmentId, rarityId: reward.rarityId, amount: reward.amount}], tx)
            }
            if(reward.type == "resource"){
                await inventoryService.assertRoomFor(userId, "resource", reward.resourceId, tx)
                await inventoryService.addResources(userId, [{resourceId: reward.resourceId, rarityId: reward.rarityId, amount: reward.amount}], tx)
            }
            if(reward.type == "xp"){
                await progressService.addXp(userId, reward.categoryId, reward.amount, tx)
            }
        }
    }, { conn });
}


const questOrder = new Map<string, number>(Object.keys(QUESTS).map((id, index) => [id, index]));

const byUnlockTime = (a: DrizzleQuest, b: DrizzleQuest) =>
    a.startedAt.getTime() - b.startedAt.getTime() || (questOrder.get(a.questId) ?? 0) - (questOrder.get(b.questId) ?? 0);

const knownQuests = async (userId: string, conn: Connection) =>
    (await questRepo.getQuests(userId, conn)).filter(isKnownQuest);

export async function getQuests(userId: string, conn: Connection = db): Promise<APIGetQuestReturn> {
    const quests = await knownQuests(userId, conn)
    const userProgress = await getUserProgress(userId, quests, conn)
    const newQuests = await checkAndAddNewQuests(userId, quests, userProgress, conn)

    return {
        quests: [...quests, ...newQuests].filter(q => q.claimedAt == null).sort(byUnlockTime).map(toQuestRow),
        userProgress
    }
}

export async function countCompletedQuests(userId: string, conn: Connection = db): Promise<number> {
    return (await questRepo.getClaimedQuestIds(userId, conn)).filter(isQuestId).length;
}

export async function unlockQuests(userId: string, conn: Connection = db): Promise<DrizzleQuest[]> {
    const quests = await knownQuests(userId, conn)
    const userProgress = await getUserProgress(userId, quests, conn)
    return checkAndAddNewQuests(userId, quests, userProgress, conn)
}

async function checkAndAddNewQuests(userId: string, unlockedQuests: KnownQuest[], userProgress: QuestCounters, conn: Connection = db): Promise<KnownQuest[]> {
    const prevUnlockedQuestsSet = new Set(unlockedQuests.map(q => q.questId))
    const potentialQuests: QuestDef[] = Object.values(QUESTS).filter(q => !prevUnlockedQuestsSet.has(q.id))

    const newlyUnlockedQuests = potentialQuests.filter(q => QuestUtils.requirmentsMet((q.requirments ?? []).map(r => r.requirment), userProgress))

    const added = (await questRepo.addQuests(
        userId,
        newlyUnlockedQuests.map(q => ({ questId: q.id, baseline: QuestUtils.questBaseline(q, userProgress) })),
        conn,
    )).filter(isKnownQuest)
    if (added.length > 0) {
        await notificationService.notify(userId, "quest_unlocked", { questIds: added.map(q => q.questId) }, conn)
    }
    return added
}

async function getUserProgress(userId: string, prevUnlcokedQuests: KnownQuest[] | null, conn: Connection = db): Promise<QuestCounters> {
    const UnlcokedQuests = prevUnlcokedQuests ?? await knownQuests(userId, conn)
    const userProgress = await questRepo.getUserStats(userId, conn)

    const progress: QuestCounters = userProgress?.progress ?? {}
    const xpProgress = await progressService.getAllCategoryProgress(userId, conn)
    
    xpProgress.forEach(p => progress[QuestUtils.generateQuestEventKey({type: "xp", categoryId: p.categoryId as CategoryId, amount: p.xp})] = p.xp)
    UnlcokedQuests.filter(q => q.claimedAt != null).forEach(q => progress[QuestUtils.generateQuestEventKey({type: "quest", questId: q.questId, amount: 1})] = 1)

    return progress
}

