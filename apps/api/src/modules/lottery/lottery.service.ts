import * as lotteryRepo from "./lottery.repository.js"
import type { Lottery, LotteryEntry } from "@idlerpg/shared/src/gameData/types.js"
import { db } from "../../db/index.js"
import { withTransaction } from "../../db/transaction.js";
import type { Connection } from "../../types/db.js"
import { badRequest, conflict, notFound } from "../../http/errors.js"
import { LOTTERY, LOTTERY_CREATION_DATA } from "../../constants.js"
import { lotteryPrizePool, lotteryWinnerCount, type APIGetLotteryReturn } from "@idlerpg/shared"
import * as inventoryService from "../inventory/inventory.service.js"
import * as notificationService from "../notification/notification.service.js"

export async function createLottery(lotteryData: Omit<Lottery, "id">, conn: Connection = db){
    if (await lotteryRepo.getOpenLottery(conn)) return
    await lotteryRepo.createLottery(lotteryData, conn)
}

export async function getLotteries(userId: string): Promise<APIGetLotteryReturn> {
    const [current, recent] = await Promise.all([
        lotteryRepo.getOpenLottery(),
        lotteryRepo.getRecentDrawnLotteries(LOTTERY.historySize),
    ])
    const lotteryIds = [...(current ? [current] : []), ...recent].map((l) => l.id)
    const [currentTotals, yours] = await Promise.all([
        lotteryRepo.getTotalTicketsByLottery(current ? [current.id] : []),
        lotteryRepo.getUserTicketsByLottery(userId, lotteryIds),
    ])

    const currentTickets = current ? currentTotals.get(current.id) ?? 0 : 0

    return {
        current: current && {
            id: current.id,
            number: current.number,
            drawTime: current.drawTime,
            ticketPrice: current.ticketPrice,
            maxUserTickets: current.maxUserTickets,
            totalTickets: currentTickets,
            prizePool: lotteryPrizePool(currentTickets, current.ticketPrice, current.houseFee),
            yourTickets: yours.get(current.id) ?? 0,
        },
        history: recent.map((l) => ({
            id: l.id,
            number: l.number,
            drawnAt: l.drawnAt!,
            topPrize: l.winningAmount,
            winnerName: l.winnerName,
            wonTopPrize: l.winnerId !== null && l.winnerId === userId,
            totalTickets: l.totalTickets ?? 0,
            prizePool: l.prizePool ?? 0,
            yourTickets: yours.get(l.id) ?? 0,
        })),
    }
}

export async function addTickets(userId: string, lotteryId: string, amount: number, conn: Connection = db){
    await withTransaction(async (tx) => {
        const lottery = await lotteryRepo.getLottery(lotteryId, tx)
        if(!lottery) throw notFound("lottery_not_found")
        if(lottery.drawnAt || lottery.drawTime.getTime() <= Date.now()) throw conflict("lottery_closed")

        const limitError = badRequest("ticket_limit_reached", { max: lottery.maxUserTickets })
        if(amount > lottery.maxUserTickets) throw limitError

        await inventoryService.takeGold(userId, amount * lottery.ticketPrice, { type: "lottery-ticket", refId: lotteryId }, tx)
        const entry = await lotteryRepo.addTickets(userId, lotteryId, amount, lottery.maxUserTickets, tx)
        if(!entry) throw limitError
    }, { conn })
}

export async function drawLotteries(conn: Connection = db){
    await withTransaction(async (tx) => {
        const lotteries = await lotteryRepo.getPendingLotteries(tx)
        if(lotteries.length === 0) return

        const lotteryIds = lotteries.map(l => l.id)

        const totalTickets = await lotteryRepo.getTotalTicketsByLottery(lotteryIds, tx)
        const entries = await lotteryRepo.getLotteryEntries(lotteryIds, tx)

        for(const lottery of lotteries){
            const ticketsSold = totalTickets.get(lottery.id) ?? 0
            const ticketHolders = entries.get(lottery.id) ?? []

            if(ticketHolders.length === 0){
                await lotteryRepo.closeLottery(lottery.id, tx)
                continue
            }

            const prizePool = lotteryPrizePool(ticketsSold, lottery.ticketPrice, lottery.houseFee)
            const payouts = allocatePotToWinners(drawWinners(ticketHolders, lotteryWinnerCount(ticketHolders.length)), prizePool)

            const drawn = await lotteryRepo.setWinner(lottery.id, payouts[0].userId, payouts[0].amount, ticketsSold, prizePool, tx)
            if(!drawn) continue

            await inventoryService.addGoldToUsers(payouts, { type: "lottery-payout", refId: lottery.id }, tx)
            await notifyTicketHolders(lottery.number, ticketsSold, ticketHolders, payouts, tx)
        }

        await createLottery(LOTTERY_CREATION_DATA(), tx)
    }, { conn })
}

async function notifyTicketHolders(lotteryNumber: number, totalTickets: number, ticketHolders: LotteryEntry[], payouts: { userId: string; amount: number }[], conn: Connection,){
    const placeByUser = new Map(payouts.map((payout, i) => [payout.userId, { place: i + 1, goldWon: payout.amount }]))

    await notificationService.notifyMany("lottery_drawn", ticketHolders.map((holder) => {
        const result = placeByUser.get(holder.userId)
        return {
            userId: holder.userId,
            payload: {
                lotteryNumber,
                ticketsBought: holder.tickets,
                totalTickets,
                place: result?.place ?? null,
                goldWon: result?.goldWon ?? 0,
            },
        }
    }), conn)
}

function allocatePotToWinners(winningIds: string[], pot: number){
    const weights = winningIds.map((_, i) => 1 / Math.pow(i + 1, 1));
    const totalWeight = weights.reduce((a, b) => a + b, 0);

    const winningsPerUser = weights.map(w => Math.floor((pot * w) / totalWeight));
    let remainder = pot - winningsPerUser.reduce((a, b) => a + b, 0);
    winningsPerUser[0] += remainder

    return winningsPerUser.map((w, i) => ({userId: winningIds[i], amount: w}))
   
}

function drawWinners(entries: LotteryEntry[], totalWinners: number, rand = Math.random){
  return entries
    .map(e => ({ id: e.userId, key: -Math.log(1 - rand()) / e.tickets }))
    .sort((a, b) => a.key - b.key)
    .slice(0, totalWinners)
    .map(x => x.id);
}