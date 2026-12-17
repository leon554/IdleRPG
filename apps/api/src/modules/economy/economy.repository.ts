import { and, asc, desc, eq, gte, ilike, lte, sql, type SQL } from "drizzle-orm";
import { db } from "../../db/index.js";
import { firstOrNull } from "../../db/helpers.js";
import { dailyEconomySnapshot, dailyGoldFlow, dailyItemMarketStats, equipment, rarity, resources } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";
import type { ItemMarketSort } from "@idlerpg/shared";

const utcStart = (day: string) => sql`(${day}::date)::timestamp at time zone 'UTC'`;
const utcDay = (column: SQL) => sql`(${column} at time zone 'UTC')::date`;

export async function tryLock(key: number, conn: Connection) {
    const result = await conn.execute<{ locked: boolean }>(sql`select pg_try_advisory_xact_lock(${key}) as locked`);
    return result.rows[0]?.locked === true;
}

export async function latestGoldFlowDay(conn: Connection) {
    const result = await conn.execute<{ day: string | null }>(sql`select max("day")::text as day from "dailyGoldFlow"`);
    return result.rows[0]?.day ?? null;
}

export async function latestItemStatsDay(conn: Connection) {
    const result = await conn.execute<{ day: string | null }>(sql`select max("day")::text as day from "dailyItemMarketStats"`);
    return result.rows[0]?.day ?? null;
}

export async function earliestLedgerDay(conn: Connection) {
    const result = await conn.execute<{ day: string | null }>(sql`select ${utcDay(sql`min("createdAt")`)}::text as day from "goldLedger"`);
    return result.rows[0]?.day ?? null;
}

export async function earliestTradeDay(conn: Connection) {
    const result = await conn.execute<{ day: string | null }>(sql`select ${utcDay(sql`min("tradedAt")`)}::text as day from "trades"`);
    return result.rows[0]?.day ?? null;
}

export async function rebuildGoldFlows(fromDay: string, toDay: string, conn: Connection) {
    await conn.execute(sql`delete from "dailyGoldFlow" where "day" between ${fromDay}::date and ${toDay}::date`);
    await conn.execute(sql`
        insert into "dailyGoldFlow" ("day", "type", "amount", "entries")
        select ${utcDay(sql`"createdAt"`)}, "type", sum("amount"), count(*)
        from "goldLedger"
        where "createdAt" >= ${utcStart(fromDay)} and "createdAt" < ${utcStart(toDay)} + interval '1 day'
        group by 1, 2
    `);
}

export async function rebuildItemMarketStats(fromDay: string, toDay: string, conn: Connection) {
    await conn.execute(sql`delete from "dailyItemMarketStats" where "day" between ${fromDay}::date and ${toDay}::date`);
    await conn.execute(sql`
        insert into "dailyItemMarketStats"
            ("day", "itemKind", "itemId", "rarityId", "trades", "itemsTraded", "goldTraded", "minUnitPrice", "maxUnitPrice", "uniqueBuyers", "uniqueSellers")
        select
            ${utcDay(sql`"tradedAt"`)},
            case when "resourceId" is not null then 'resource' else 'equipment' end,
            coalesce("resourceId", "equipmentId"),
            "rarityId",
            count(*),
            sum("quantity"),
            sum("quantity" * "unitPrice"),
            min("unitPrice"),
            max("unitPrice"),
            count(distinct "buyerId"),
            count(distinct "sellerId")
        from "trades"
        where "tradedAt" >= ${utcStart(fromDay)} and "tradedAt" < ${utcStart(toDay)} + interval '1 day'
        group by 1, 2, 3, 4
    `);
}

export async function writeSnapshot(today: string, conn: Connection) {
    await conn.execute(sql`
        insert into "dailyEconomySnapshot" ("day", "totalGold", "ledgerTotal", "playersWithGold", "activePlayers", "newSignups", "capturedAt")
        select
            ${today}::date,
            (select coalesce(sum("gold"), 0) from "inventory"),
            (select coalesce(sum("amount"), 0) from "dailyGoldFlow"),
            (select count(*) from "inventory" where "gold" > 0),
            (select count(*) from "users" where "lastLoggedIn" >= ${utcStart(today)}),
            (select count(*) from "users" where "createdAt" >= ${utcStart(today)}),
            now()
        on conflict ("day") do update set
            "totalGold" = excluded."totalGold",
            "ledgerTotal" = excluded."ledgerTotal",
            "playersWithGold" = excluded."playersWithGold",
            "activePlayers" = excluded."activePlayers",
            "newSignups" = excluded."newSignups",
            "capturedAt" = excluded."capturedAt"
    `);
}

export async function findGoldFlows(fromDay: string, toDay: string, conn: Connection = db) {
    return conn.select().from(dailyGoldFlow)
        .where(and(gte(dailyGoldFlow.day, fromDay), lte(dailyGoldFlow.day, toDay)))
        .orderBy(asc(dailyGoldFlow.day));
}

export async function findDailyMarketTotals(fromDay: string, toDay: string, conn: Connection = db) {
    return conn
        .select({
            day: dailyItemMarketStats.day,
            trades: sql<number>`sum(${dailyItemMarketStats.trades})`.mapWith(Number),
            itemsTraded: sql<number>`sum(${dailyItemMarketStats.itemsTraded})`.mapWith(Number),
            goldTraded: sql<number>`sum(${dailyItemMarketStats.goldTraded})`.mapWith(Number),
        })
        .from(dailyItemMarketStats)
        .where(and(gte(dailyItemMarketStats.day, fromDay), lte(dailyItemMarketStats.day, toDay)))
        .groupBy(dailyItemMarketStats.day);
}

export async function findEconomySnapshots(fromDay: string, toDay: string, conn: Connection = db) {
    return conn.select().from(dailyEconomySnapshot)
        .where(and(gte(dailyEconomySnapshot.day, fromDay), lte(dailyEconomySnapshot.day, toDay)))
        .orderBy(asc(dailyEconomySnapshot.day));
}

export async function findLatestEconomySnapshot(conn: Connection = db) {
    const rows = await conn.select().from(dailyEconomySnapshot).orderBy(desc(dailyEconomySnapshot.day)).limit(1);
    return firstOrNull(rows);
}

const itemName = sql<string>`coalesce(${resources.itemName}, ${equipment.name})`;

const itemSummaryColumns = {
    itemKind: dailyItemMarketStats.itemKind,
    itemId: dailyItemMarketStats.itemId,
    rarityId: dailyItemMarketStats.rarityId,
    rarityName: rarity.name,
    itemName,
    trades: sql<number>`sum(${dailyItemMarketStats.trades})`.mapWith(Number),
    itemsTraded: sql<number>`sum(${dailyItemMarketStats.itemsTraded})`.mapWith(Number),
    goldTraded: sql<number>`sum(${dailyItemMarketStats.goldTraded})`.mapWith(Number),
    minUnitPrice: sql<number>`min(${dailyItemMarketStats.minUnitPrice})`.mapWith(Number),
    maxUnitPrice: sql<number>`max(${dailyItemMarketStats.maxUnitPrice})`.mapWith(Number),
    avgDailyBuyers: sql<number>`avg(${dailyItemMarketStats.uniqueBuyers})`.mapWith(Number),
    avgDailySellers: sql<number>`avg(${dailyItemMarketStats.uniqueSellers})`.mapWith(Number),
    activeDays: sql<number>`count(*)`.mapWith(Number),
};

const SORT_COLUMNS: Record<ItemMarketSort, SQL> = {
    goldTraded: sql`sum(${dailyItemMarketStats.goldTraded})`,
    trades: sql`sum(${dailyItemMarketStats.trades})`,
    itemsTraded: sql`sum(${dailyItemMarketStats.itemsTraded})`,
};

const escapeLike = (term: string) => term.replace(/[\\%_]/g, (c) => `\\${c}`);

type ItemFilter = { fromDay: string; toDay: string; search?: string; item?: { kind: "resource" | "equipment"; id: string; rarityId: string } };

function itemStatsQuery({ fromDay, toDay, search, item }: ItemFilter, conn: Connection) {
    return conn
        .select(itemSummaryColumns)
        .from(dailyItemMarketStats)
        .innerJoin(rarity, eq(rarity.id, dailyItemMarketStats.rarityId))
        .leftJoin(resources, and(eq(dailyItemMarketStats.itemKind, "resource"), eq(resources.id, dailyItemMarketStats.itemId)))
        .leftJoin(equipment, and(eq(dailyItemMarketStats.itemKind, "equipment"), eq(equipment.id, dailyItemMarketStats.itemId)))
        .where(and(
            gte(dailyItemMarketStats.day, fromDay),
            lte(dailyItemMarketStats.day, toDay),
            search ? ilike(itemName, `%${escapeLike(search)}%`) : undefined,
            item ? and(eq(dailyItemMarketStats.itemKind, item.kind), eq(dailyItemMarketStats.itemId, item.id), eq(dailyItemMarketStats.rarityId, item.rarityId)) : undefined,
        ))
        .groupBy(dailyItemMarketStats.itemKind, dailyItemMarketStats.itemId, dailyItemMarketStats.rarityId, rarity.name, rarity.tier, resources.itemName, equipment.name);
}

export async function findItemSummaries(filter: ItemFilter, sort: ItemMarketSort, limit: number, conn: Connection = db) {
    return itemStatsQuery(filter, conn).orderBy(desc(SORT_COLUMNS[sort]), asc(itemName), asc(rarity.tier)).limit(limit);
}

export async function findItemSummary(filter: ItemFilter, conn: Connection = db) {
    return firstOrNull(await itemStatsQuery(filter, conn));
}

export async function findItemDays(item: { kind: "resource" | "equipment"; id: string; rarityId: string }, fromDay: string, toDay: string, conn: Connection = db) {
    return conn.select().from(dailyItemMarketStats)
        .where(and(
            eq(dailyItemMarketStats.itemKind, item.kind),
            eq(dailyItemMarketStats.itemId, item.id),
            eq(dailyItemMarketStats.rarityId, item.rarityId),
            gte(dailyItemMarketStats.day, fromDay),
            lte(dailyItemMarketStats.day, toDay),
        ))
        .orderBy(asc(dailyItemMarketStats.day));
}

export async function findItemNames(item: { kind: "resource" | "equipment"; id: string; rarityId: string }, conn: Connection = db) {
    const [rarityRow] = await conn.select({ name: rarity.name }).from(rarity).where(eq(rarity.id, item.rarityId));
    const [itemRow] = item.kind === "resource"
        ? await conn.select({ name: resources.itemName }).from(resources).where(eq(resources.id, item.id))
        : await conn.select({ name: equipment.name }).from(equipment).where(eq(equipment.id, item.id));
    if (!rarityRow || !itemRow) return null;
    return { itemName: itemRow.name, rarityName: rarityRow.name };
}
