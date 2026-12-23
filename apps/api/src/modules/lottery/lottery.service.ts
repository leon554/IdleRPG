import * as lotteryRepo from "./lottery.repository.js"
import { db } from "../../db/index.js"
import { withTransaction } from "../../db/transaction.js";
import type { Connection } from "../../types/db.js"
import * as inventoryService from "../inventory/inventory.service.js"
import * as notificationService from "../notification/notification.service.js"

export async function retireOpenLotteries(conn: Connection = db){
    await withTransaction(async (tx) => {
        const lotteries = await lotteryRepo.getOpenLotteriesForUpdate(tx)
        if(lotteries.length === 0) return

        const entries = await lotteryRepo.getLotteryEntries(lotteries.map(l => l.id), tx)

        for(const lottery of lotteries){
            const closed = await lotteryRepo.closeLottery(lottery.id, tx)
            if(!closed) continue

            const refunds = (entries.get(lottery.id) ?? []).map((entry) => ({
                userId: entry.userId,
                tickets: entry.tickets,
                amount: entry.tickets * lottery.ticketPrice,
            }))
            if(refunds.length === 0) continue

            await inventoryService.addGoldToUsers(refunds, { type: "lottery-payout", refId: lottery.id }, tx)
            await notificationService.notifyMany("announcement", refunds.map(({ userId, tickets, amount }) => ({
                userId,
                payload: {
                    title: "Lottery closed",
                    body: `The lottery has been retired. Your ${tickets.toLocaleString("en-US")} ticket${tickets === 1 ? "" : "s"} for Lottery #${lottery.number} ${tickets === 1 ? "was" : "were"} refunded: ${amount.toLocaleString("en-US")} gold is back in your inventory.`,
                },
            })), tx)
        }
    }, { conn })
}
