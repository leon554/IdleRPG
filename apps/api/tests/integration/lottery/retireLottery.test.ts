import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { lottery, lotteryEntry, notification } from "../../../src/db/schema.js";
import { takeGold } from "../../../src/modules/inventory/inventory.service.js";
import { retireOpenLotteries } from "../../../src/modules/lottery/lottery.service.js";
import { expectBalancesNeverNegative, expectLedgerMatchesInventories, goldOf } from "../support/economy.js";
import { createUser } from "../support/factories.js";

const TICKET_PRICE = 100;

async function openLottery() {
    const [row] = await db
        .insert(lottery)
        .values({ maxUserTickets: 1000, ticketPrice: TICKET_PRICE, houseFee: 0.3, drawTime: new Date(Date.now() + 86_400_000) })
        .returning();
    return row;
}

async function buyTickets(userId: string, lotteryId: string, tickets: number) {
    await takeGold(userId, tickets * TICKET_PRICE, { type: "lottery-ticket", refId: lotteryId });
    await db.insert(lotteryEntry).values({ userId, lotteryId, tickets });
}

describe("retireOpenLotteries", () => {
    it("refunds every ticket holder, closes the lottery and notifies holders", async () => {
        const alice = await createUser({ gold: 10_000 });
        const bob = await createUser({ gold: 10_000 });
        const bystander = await createUser({ gold: 10_000 });
        const open = await openLottery();
        await buyTickets(alice.id, open.id, 3);
        await buyTickets(bob.id, open.id, 1);

        await retireOpenLotteries();

        expect(await goldOf(alice.id)).toBe(10_000);
        expect(await goldOf(bob.id)).toBe(10_000);
        expect(await goldOf(bystander.id)).toBe(10_000);

        const [closed] = await db.select().from(lottery).where(eq(lottery.id, open.id));
        expect(closed.drawnAt).not.toBeNull();
        expect(closed.winnerId).toBeNull();

        const notes = await db.select().from(notification).where(eq(notification.type, "announcement"));
        expect(notes.map((n) => n.recipientId).sort()).toEqual([alice.id, bob.id].sort());

        await expectLedgerMatchesInventories();
        await expectBalancesNeverNegative();
    });

    it("does nothing the second time", async () => {
        const alice = await createUser({ gold: 10_000 });
        const open = await openLottery();
        await buyTickets(alice.id, open.id, 2);

        await retireOpenLotteries();
        await retireOpenLotteries();

        expect(await goldOf(alice.id)).toBe(10_000);
        expect(await db.select().from(notification)).toHaveLength(1);
    });

    it("closes an open lottery with no tickets without notifying anyone", async () => {
        const open = await openLottery();

        await retireOpenLotteries();

        const [closed] = await db.select().from(lottery).where(eq(lottery.id, open.id));
        expect(closed.drawnAt).not.toBeNull();
        expect(await db.select().from(notification)).toHaveLength(0);
    });
});
