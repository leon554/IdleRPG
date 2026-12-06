import { isQuestComplete, isQuestId, objectiveMatches, QUESTS, type ClaimQuestResult, type QuestEvent, type QuestProgress } from "@idlerpg/shared";
import { db } from "../../db/index.js";
import { lockUser } from "../../db/helpers.js";
import { badRequest, conflict, notFound } from "../../http/errors.js";
import type { Connection } from "../../types/db.js";
import * as inventoryService from "../inventory/inventory.service.js";
import * as questRepo from "./quest.repository.js";

export async function getQuests(userId: string, conn: Connection = db): Promise<QuestProgress[]> {
    const rows = await questRepo.findQuestProgress(userId, conn);
    const byId = new Map(rows.map((row) => [row.questId, row]));

    return Object.keys(QUESTS).map((questId) => {
        const row = byId.get(questId);
        return { questId, progress: row?.progress ?? {}, claimedAt: row?.claimedAt?.toISOString() ?? null };
    });
}

export async function recordEvents(userId: string, events: QuestEvent[], conn: Connection = db) {
    for (const event of events) {
        if (event.amount <= 0) continue;
        for (const [questId, quest] of Object.entries(QUESTS)) {
            for (const step of quest.steps) {
                if (!objectiveMatches(step.objective, event)) continue;
                await questRepo.addStepProgress(userId, questId, step.id, event.amount, step.objective.amount, conn);
            }
        }
    }
}

export async function claimQuest(userId: string, questId: string): Promise<ClaimQuestResult> {
    if (!isQuestId(questId)) throw notFound("quest_not_found");
    const quest = QUESTS[questId];

    return db.transaction(async (tx) => {
        await lockUser(userId, tx);
        const row = await questRepo.findQuestProgressForUpdate(userId, questId, tx);
        if (row?.claimedAt) throw conflict("quest_already_claimed");
        if (!row || !isQuestComplete(quest, row.progress)) throw badRequest("quest_not_complete");

        await questRepo.markClaimed(userId, questId, tx);
        const gold = await inventoryService.addGold(userId, quest.reward.gold, tx);

        return { quests: await getQuests(userId, tx), goldEarned: quest.reward.gold, gold };
    });
}
