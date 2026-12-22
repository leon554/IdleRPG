import { sql } from "drizzle-orm";
import {pgTable, uuid, text, integer, bigint, doublePrecision, timestamp, date, primaryKey, unique, uniqueIndex, index, check, foreignKey, jsonb, numeric, boolean,} from "drizzle-orm/pg-core";
import { GOLD_LEDGER_TYPES, ROLES, type NotificationType, type QuestCounters } from "@idlerpg/shared";
import { LOTTERY } from "../constants.js";

const timestamptz = () => timestamp({ withTimezone: true });

export const users = pgTable(
  "users",
  {
    id: uuid().primaryKey().defaultRandom(),
    userName: text().notNull(),
    email: text().notNull(), 
    passwordHash: text().notNull(),
    emailVerifiedAt: timestamptz(),
    createdAt: timestamptz().notNull().defaultNow(),
    lastLoggedIn: timestamptz().notNull().defaultNow(),
    totalXp: bigint({ mode: "number" }).notNull().default(0),
    profileString: text().notNull(),
    bannedAt: timestamptz(),
    banReason: text(),
    bannedUntil: timestamptz(),
    role: text({ enum: ROLES }).notNull().default("player"),
  },
  (t) => [
    unique("users_email_unique").on(t.email),
    check("users_role_check", sql`${t.role} IN (${sql.raw(ROLES.map((r) => `'${r}'`).join(", "))})`),
    check("users_ban_check", sql`(${t.banReason} IS NULL AND ${t.bannedUntil} IS NULL) OR ${t.bannedAt} IS NOT NULL`),
    check("users_bannedUntil_check", sql`${t.bannedUntil} IS NULL OR ${t.bannedUntil} > ${t.bannedAt}`),
    uniqueIndex("users_userName_unique").on(sql`lower(${t.userName})`),
    check("users_totalXp_check", sql`${t.totalXp} >= 0`),
    index("users_leaderboard_index").on(t.totalXp.desc().nullsFirst(), t.createdAt, t.id),
  ],
);

export const session = pgTable(
  "session",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    sessionHash: text().notNull(),
    expiresAt: timestamptz().notNull(),
    createdAt: timestamptz().notNull().defaultNow(),
    lastUsedAt: timestamptz().notNull().defaultNow(),
    deviceInfo: text(),
  },
  (t) => [
    unique("session_sessionHash_unique").on(t.sessionHash),
    index("session_userId_index").on(t.userId),
    index("session_expiresAt_index").on(t.expiresAt),
  ],
);

export const emailVerification = pgTable(
  "emailVerification",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    purpose: text({ enum: ["verify_email", "reset_password"] }).notNull(),
    tokenHash: text().notNull(),
    expiresAt: timestamptz().notNull(),
    attempts: integer().notNull().default(0),
    createdAt: timestamptz().notNull().defaultNow(),
  },
  (t) => [
    check("emailVerification_purpose_check", sql`${t.purpose} IN ('verify_email', 'reset_password')`),
    check("emailVerification_attempts_check", sql`${t.attempts} >= 0`),
    index("emailVerification_lookup_index").on(t.userId, t.purpose, t.createdAt),
    index("emailVerification_expiresAt_index").on(t.expiresAt),
  ],
);


export const categories = pgTable(
  "categories",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    type: text().notNull(),
    xpRate: integer().notNull(),
    baseProgress: doublePrecision().notNull().default(0),
    baseQuality: doublePrecision().notNull().default(0),
    baseYield: doublePrecision().notNull().default(0),
    baseGatheringPoints: doublePrecision().notNull().default(0),
  },
  (t) => [
    unique("categories_name_unique").on(t.name),
    check("categories_xpRate_check", sql`${t.xpRate} > 0`),
  ],
);

export const rarity = pgTable(
  "rarity",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    tier: integer().notNull(),
    color: text().notNull(),
    odds: doublePrecision().notNull(),
  },
  (t) => [
    unique("rarity_name_unique").on(t.name),
    unique("rarity_tier_unique").on(t.tier),
    check("rarity_tier_check", sql`${t.tier} >= 1`),
    check("rarity_odds_check", sql`${t.odds} > 0`),
  ],
);

export const resources = pgTable(
  "resources",
  {
    id: text().primaryKey(),
    categoryId: text().notNull().references(() => categories.id, { onDelete: "restrict" }),
    itemName: text().notNull(),
    tier: integer().notNull().default(1),
    progressRequirement: integer().notNull().default(0),
    qualityRequirement: integer().notNull().default(0),
    yieldRequirement: integer().notNull().default(0),
    vendorPrice: bigint({ mode: "number" }).notNull().default(0),
  },
  (t) => [
    unique("resources_itemName_unique").on(t.itemName),
    check(
      "resources_requirements_check",
      sql`${t.progressRequirement} >= 0 AND ${t.qualityRequirement} >= 0 AND ${t.yieldRequirement} >= 0`,
    ),
    check("resources_vendorPrice_check", sql`${t.vendorPrice} >= 0`),
    check("resources_tier_check", sql`${t.tier} >= 1`),
    index("resources_categoryId_index").on(t.categoryId),
  ],
);

export const equipment = pgTable(
  "equipment",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    typeId: text().notNull().references(() => equipmentType.id, { onDelete: "restrict" }),
    tier: integer().notNull().default(1),
    levelRequirement: integer().notNull().default(1),
    vendorPrice: bigint({ mode: "number" }).notNull().default(0),
  },
  (t) => [
    unique("equipment_name_unique").on(t.name),
    check("equipment_levelRequirement_check", sql`${t.levelRequirement} >= 1`),
    check("equipment_vendorPrice_check", sql`${t.vendorPrice} >= 0`),
    check("equipment_tier_check", sql`${t.tier} >= 1`),
    index("equipment_typeId_index").on(t.typeId),
  ],
);

export const equipmentCategory = pgTable(
  "equipmentCategory",
  {
    equipmentId: text().notNull().references(() => equipment.id, { onDelete: "cascade" }),
    categoryId: text().notNull().references(() => categories.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.equipmentId, t.categoryId] }),
    index("equipmentCategory_categoryId_index").on(t.categoryId),
  ],
);

export const equipmentType = pgTable(
  "equipmentType",
  {
    id: text().primaryKey(),
    name: text().notNull(),
  },
  (t) => [unique("equipmentType_name_unique").on(t.name)],
);

export const equipmentStats = pgTable(
  "equipmentStats",
  {
    equipmentId: text().notNull().references(() => equipment.id, { onDelete: "cascade" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
    progress: doublePrecision().notNull().default(0),
    quality: doublePrecision().notNull().default(0),
    yield: doublePrecision().notNull().default(0),
    gatheringPoints: doublePrecision().notNull().default(0),
    effectType: text(),
    effectStregth: numeric("effectStregth", { mode: "number" })
  },
  (t) => [primaryKey({ columns: [t.equipmentId, t.rarityId] })],
);

export const globalEffects = pgTable(
  "globalEffects",
  {
    id: uuid().primaryKey().defaultRandom(),
    effectType: text(),
    effectStregth: numeric("effectStregth", { mode: "number" }),
    category: text().references(() => categories.id, { onDelete: "restrict" }),
    startDate: timestamptz().notNull().defaultNow(),
    expireryDate: timestamptz().notNull()
  },
);

export const slots = pgTable(
  "slots",
  {
    id: text().primaryKey(),
    categoryId: text().notNull().references(() => categories.id, { onDelete: "restrict" }),
    equipmentTypeId: text().notNull().references(() => equipmentType.id, { onDelete: "restrict" }),
    name: text().notNull(),
    sortOrder: integer().notNull().default(0),
  },
  (t) => [
    unique("slots_category_name_unique").on(t.categoryId, t.name),
    index("slots_equipmentTypeId_index").on(t.equipmentTypeId),
  ],
);

export const actions = pgTable(
  "actions",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    yieldMultiplier: doublePrecision().notNull().default(0),
    qualityMultiplier: doublePrecision().notNull().default(0),
    progressMultiplier: doublePrecision().notNull().default(0),
    gatheringPointCost: doublePrecision().notNull().default(0),
    delaySeconds: doublePrecision().notNull().default(0.5),
  },
  (t) => [
    unique("actions_name_unique").on(t.name),
    check("actions_delaySeconds_check", sql`${t.delaySeconds} >= 0`),
  ],
);


export const recipes = pgTable(
  "recipes",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    categoryId: text().notNull().references(() => categories.id, { onDelete: "restrict" }),
    outputEquipmentId: text().references(() => equipment.id, { onDelete: "restrict" }),
    outputResourceId: text().references(() => resources.id, { onDelete: "restrict" }),
    outputQuantity: integer().notNull().default(1),
    levelRequirement: integer().notNull().default(0),
    tier: integer().notNull().default(1),
    progressRequirement: integer().notNull().default(100),
    qualityRequirement: integer().notNull().default(50),
  },
  (t) => [
    unique("recipes_name_unique").on(t.name),
    check("recipes_output_check", sql`(${t.outputEquipmentId} IS NULL) <> (${t.outputResourceId} IS NULL)`),
    check("recipes_outputQuantity_check", sql`${t.outputQuantity} >= 1`),
    check("recipes_tier_check", sql`${t.tier} >= 1`),
    check("recipes_levelRequirement_check", sql`${t.levelRequirement} >= 0`),
    index("recipes_categoryId_index").on(t.categoryId),
  ],
);

export const requiredResources = pgTable(
  "requiredResources",
  {
    recipeId: text().notNull().references(() => recipes.id, { onDelete: "cascade" }),
    resourceId: text().notNull().references(() => resources.id, { onDelete: "restrict" }),
    amount: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.recipeId, t.resourceId] }),
    check("requiredResources_amount_check", sql`${t.amount} > 0`),
    index("requiredResources_resourceId_index").on(t.resourceId),
  ],
);

export const resourceGatheringGroup = pgTable(
  "resourceGatheringGroup",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    mainResourceId: text().notNull().references(() => resources.id, { onDelete: "restrict" }),
    levelRequirement: integer().notNull().default(0),
    xpRequirement: bigint({ mode: "number" }).notNull().default(0),
  },
  (t) => [
    unique("resourceGatheringGroup_mainResourceId_unique").on(t.mainResourceId),
    check("resourceGatheringGroup_levelRequirement_check", sql`${t.levelRequirement} >= 0`),
    check("resourceGatheringGroup_xpRequirement_check", sql`${t.xpRequirement} >= 0`),
  ],
);

export const gatheringGroupSecondaryResources = pgTable(
  "gatheringGroupSecondaryResources",
  {
    gatheringGroupId: text().notNull().references(() => resourceGatheringGroup.id, { onDelete: "cascade" }),
    resourceId: text().notNull().references(() => resources.id, { onDelete: "restrict" }),
    dropChance: doublePrecision().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.gatheringGroupId, t.resourceId] }),
    check("gatheringGroupSecondaryResources_dropChance_check", sql`${t.dropChance} > 0 AND ${t.dropChance} <= 1`),
    index("gatheringGroupSecondaryResources_resourceId_index").on(t.resourceId),
  ],
);

export const inventory = pgTable(
  "inventory",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    maxSpace: integer().notNull(),
    gold: bigint({ mode: "number" }).notNull().default(0),
  },
  (t) => [
    unique("inventory_userId_unique").on(t.userId),
    check("inventory_maxSpace_check", sql`${t.maxSpace} > 0`),
    check("inventory_gold_check", sql`${t.gold} >= 0`),
  ],
);

export const categoryLevel = pgTable(
  "categoryLevel",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    categoryId: text().notNull().references(() => categories.id, { onDelete: "restrict" }),
    level: integer().notNull().default(1),
    xp: bigint({ mode: "number" }).notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.categoryId] }),
    check("categoryLevel_level_check", sql`${t.level} >= 1`),
    check("categoryLevel_xp_check", sql`${t.xp} >= 0`),
    index("categoryLevel_categoryId_index").on(t.categoryId),
  ],
);

export const resourceCollection = pgTable(
  "resourceCollection",
  {
    inventoryId: uuid().notNull().references(() => inventory.id, { onDelete: "cascade" }),
    resourceId: text().notNull().references(() => resources.id, { onDelete: "restrict" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
    quantity: bigint({ mode: "number" }).notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.inventoryId, t.resourceId, t.rarityId] }),
    check("resourceCollection_quantity_check", sql`${t.quantity} >= 0`),
    index("resourceCollection_resourceId_index").on(t.resourceId),
  ],
);

export const equipmentCollection = pgTable(
  "equipmentCollection",
  {
    inventoryId: uuid().notNull().references(() => inventory.id, { onDelete: "cascade" }),
    equipmentId: text().notNull().references(() => equipment.id, { onDelete: "restrict" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
    quantity: bigint({ mode: "number" }).notNull().default(0),
    createdAt: timestamptz().notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.inventoryId, t.equipmentId, t.rarityId] }),
    check("equipmentCollection_quantity_check", sql`${t.quantity} >= 0`),
    index("equipmentCollection_equipmentId_index").on(t.equipmentId),
  ],
);

export const equippedItem = pgTable(
  "equippedItem",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    slotId: text().notNull().references(() => slots.id, { onDelete: "restrict" }),
    equipmentId: text().notNull().references(() => equipment.id, { onDelete: "restrict" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.slotId] }),
    index("equippedItem_equipmentId_index").on(t.equipmentId),
    foreignKey({
      name: "equippedItem_equipmentStats_fk",
      columns: [t.equipmentId, t.rarityId],
      foreignColumns: [equipmentStats.equipmentId, equipmentStats.rarityId],
    }).onDelete("restrict"),
  ],
);


export const task = pgTable(
  "task",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    gatheringGroupId: text().references(() => resourceGatheringGroup.id, { onDelete: "restrict" }),
    recipeId: text().references(() => recipes.id, { onDelete: "restrict" }),
    craftCount: integer(),
    completedCount: integer().notNull().default(0),
    startTime: timestamptz().notNull().defaultNow(),
    lastClaimedAt: timestamptz().notNull().defaultNow(),
    cycleMs: integer().notNull().default(8000),
    baseCycleMs: integer().notNull(),
  },
  (t) => [
    unique("task_userId_unique").on(t.userId),
    check("task_target_check", sql`(${t.gatheringGroupId} IS NULL) <> (${t.recipeId} IS NULL)`),
    check(
      "task_craftCount_check",
      sql`${t.craftCount} IS NULL OR (${t.craftCount} > 0 AND ${t.recipeId} IS NOT NULL)`,
    ),
    check("task_cycleMs_check", sql`${t.cycleMs} > 0`),
    check("task_baseCycleMs_check", sql`${t.baseCycleMs} > 0`),
    check(
      "task_completedCount_check",
      sql`${t.completedCount} >= 0 AND (${t.craftCount} IS NULL OR ${t.completedCount} <= ${t.craftCount})`,
    ),
  ],
);

export const taskAction = pgTable(
  "taskAction",
  {
    taskId: uuid().notNull().references(() => task.id, { onDelete: "cascade" }),
    actionId: text().notNull().references(() => actions.id, { onDelete: "restrict" }),
    position: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.taskId, t.position] }),
    check("taskAction_position_check", sql`${t.position} >= 0`),
    index("taskAction_actionId_index").on(t.actionId),
  ],
);


export const taskRecipeInput = pgTable(
  "taskRecipeInput",
  {
    taskId: uuid().notNull().references(() => task.id, { onDelete: "cascade" }),
    resourceId: text().notNull().references(() => resources.id, { onDelete: "restrict" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.resourceId] })],
);


export const marketListing = pgTable(
  "marketListing",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    orderType: text({ enum: ["buy", "sell"] }).notNull(),
    equipmentId: text().references(() => equipment.id, { onDelete: "restrict" }),
    resourceId: text().references(() => resources.id, { onDelete: "restrict" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
    originalQuantity: bigint({ mode: "number" }).notNull(),
    quantity: bigint({ mode: "number" }).notNull(),
    unitPrice: bigint({ mode: "number" }).notNull(),
    status: text({ enum: ["active", "filled", "cancelled", "expired"] }).notNull().default("active"),
    listedAt: timestamptz().notNull().defaultNow(),
    expiresAt: timestamptz().notNull(),
    collectedAt: timestamptz(),
    targetUserId: uuid().references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    check("marketListing_orderType_check", sql`${t.orderType} IN ('buy', 'sell')`),
    check("marketListing_status_check", sql`${t.status} IN ('active', 'filled', 'cancelled', 'expired')`),
    check("marketListing_item_check", sql`(${t.equipmentId} IS NULL) <> (${t.resourceId} IS NULL)`),
    check(
      "marketListing_quantity_check",
      sql`${t.originalQuantity} > 0 AND ${t.quantity} >= 0 AND ${t.quantity} <= ${t.originalQuantity}`,
    ),
    check("marketListing_unitPrice_check", sql`${t.unitPrice} > 0`),
    check("marketListing_expiry_check", sql`${t.expiresAt} > ${t.listedAt}`),
    index("marketListing_resource_book_index")
      .on(t.resourceId, t.rarityId, t.orderType, t.unitPrice)
      .where(sql`${t.status} = 'active' AND ${t.resourceId} IS NOT NULL`),
    index("marketListing_equipment_book_index")
      .on(t.equipmentId, t.rarityId, t.orderType, t.unitPrice)
      .where(sql`${t.status} = 'active' AND ${t.equipmentId} IS NOT NULL`),
    index("marketListing_userId_index").on(t.userId),
    index("marketListing_expiresAt_index").on(t.expiresAt).where(sql`${t.status} = 'active'`),
    index("marketListing_targetUserId_index").on(t.targetUserId).where(sql`${t.status} = 'active' AND ${t.targetUserId} IS NOT NULL`),
    check("marketListing_target_not_self_check", sql`${t.targetUserId} IS NULL OR ${t.targetUserId} <> ${t.userId}`),
  ],
);

export const trades = pgTable(
  "trades",
  {
    id: uuid().primaryKey().defaultRandom(),
    listingId: uuid().references(() => marketListing.id, { onDelete: "set null" }),
    sellerId: uuid().references(() => users.id, { onDelete: "set null" }),
    buyerId: uuid().references(() => users.id, { onDelete: "set null" }),
    equipmentId: text().references(() => equipment.id, { onDelete: "restrict" }),
    resourceId: text().references(() => resources.id, { onDelete: "restrict" }),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
    quantity: bigint({ mode: "number" }).notNull(),
    unitPrice: bigint({ mode: "number" }).notNull(),
    tradedAt: timestamptz().notNull().defaultNow(),
    wasPrivate: boolean().notNull().default(false),
  },
  (t) => [
    check("trades_item_check", sql`(${t.equipmentId} IS NULL) <> (${t.resourceId} IS NULL)`),
    check("trades_quantity_check", sql`${t.quantity} > 0`),
    check("trades_unitPrice_check", sql`${t.unitPrice} > 0`),
    index("trades_listingId_index").on(t.listingId),
    index("trades_sellerId_index").on(t.sellerId),
    index("trades_buyerId_index").on(t.buyerId),
    index("trades_tradedAt_index").on(t.tradedAt),
    index("trades_resource_history_index")
      .on(t.resourceId, t.rarityId, t.tradedAt, t.unitPrice, t.quantity)
      .where(sql`${t.resourceId} IS NOT NULL`),
    index("trades_equipment_history_index")
      .on(t.equipmentId, t.rarityId, t.tradedAt, t.unitPrice, t.quantity)
      .where(sql`${t.equipmentId} IS NOT NULL`),
  ],
);

export const notification = pgTable(
  "notification",
  {
    id: uuid().primaryKey().defaultRandom(),
    recipientId: uuid().references(() => users.id, { onDelete: "cascade" }),
    type: text().$type<NotificationType>().notNull(),
    payload: jsonb().notNull(),
    createdAt: timestamptz().notNull().defaultNow(),
    expiresAt: timestamptz().notNull(),
    pushedAt: timestamptz(),
  },
  (t) => [
    index("notification_recipient_index").on(t.recipientId, t.createdAt).where(sql`${t.recipientId} IS NOT NULL`),
    index("notification_global_index").on(t.expiresAt).where(sql`${t.recipientId} IS NULL`),
    index("notification_unpushed_index").on(t.createdAt).where(sql`${t.recipientId} IS NOT NULL AND ${t.pushedAt} IS NULL`),
    check("notification_expiry_check", sql`${t.expiresAt} > ${t.createdAt}`),
  ],
);

export const pushToken = pgTable(
  "pushToken",
  {
    token: text().primaryKey(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamptz().notNull().defaultNow(),
    updatedAt: timestamptz().notNull().defaultNow(),
  },
  (t) => [index("pushToken_userId_index").on(t.userId)],
);

export const notificationDismissal = pgTable(
  "notificationDismissal",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    notificationId: uuid().notNull().references(() => notification.id, { onDelete: "cascade" }),
    dismissedAt: timestamptz().notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.notificationId] }),
    index("notificationDismissal_notificationId_index").on(t.notificationId),
  ],
);

export const quests = pgTable(
  "quests",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    questId: text().notNull(),
    startedAt: timestamptz().notNull().defaultNow(),
    questStartProgress: jsonb().$type<QuestCounters>().notNull().default({}),
    claimedAt: timestamptz(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.questId] }),
  ],
);

export const userStats = pgTable(
  "userStats",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    progress: jsonb().$type<QuestCounters>().notNull().default({}),
  },
  (t) => [
    primaryKey({ columns: [t.userId] }),
  ],
);

export const lottery = pgTable(
  "lottery",
  {
    id: uuid().primaryKey().defaultRandom(),
    number: integer().generatedAlwaysAsIdentity(),
    houseFee: numeric({ mode: "number" }).default(0.3).notNull(),
    drawTime: timestamptz().notNull(),
    drawnAt: timestamptz(),
    maxUserTickets: integer().default(LOTTERY.maxUserTickets).notNull(),
    winnerId: uuid().references(() => users.id, { onDelete: "set null" }),
    ticketPrice: integer().default(10000).notNull(),
    winningAmount: bigint({ mode: "number" }),
    totalTickets: bigint({ mode: "number" }),
    prizePool: bigint({ mode: "number" }),
  },
);

export const lotteryEntry = pgTable(
  "lotteryEntry",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    lotteryId: uuid().notNull().references(() => lottery.id, { onDelete: "cascade" }),
    tickets: integer().notNull()
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.lotteryId]}),
  ],
);


export const goldLedger = pgTable(
  "goldLedger",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid().references(() => users.id, { onDelete: "set null" }),
    type: text({ enum: GOLD_LEDGER_TYPES }).notNull(),
    amount: bigint({ mode: "number" }).notNull(),
    balanceAfter: bigint({ mode: "number" }).notNull(),
    refId: text(),
    createdAt: timestamptz().notNull().defaultNow(),
  },
  (t) => [
    check("goldLedger_type_check", sql`${t.type} IN (${sql.raw(GOLD_LEDGER_TYPES.map((v) => `'${v}'`).join(", "))})`),
    check("goldLedger_amount_check", sql`${t.amount} <> 0`),
    check("goldLedger_balanceAfter_check", sql`${t.balanceAfter} >= 0`),
    index("goldLedger_user_index").on(t.userId, t.createdAt),
    index("goldLedger_type_index").on(t.type, t.createdAt),
  ],
);

const day = () => date({ mode: "string" });

export const dailyGoldFlow = pgTable(
  "dailyGoldFlow",
  {
    day: day().notNull(),
    type: text({ enum: GOLD_LEDGER_TYPES }).notNull(),
    amount: bigint({ mode: "number" }).notNull(),
    entries: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.type] }),
    check("dailyGoldFlow_type_check", sql`${t.type} IN (${sql.raw(GOLD_LEDGER_TYPES.map((v) => `'${v}'`).join(", "))})`),
    check("dailyGoldFlow_entries_check", sql`${t.entries} > 0`),
  ],
);

export const dailyItemMarketStats = pgTable(
  "dailyItemMarketStats",
  {
    day: day().notNull(),
    itemKind: text({ enum: ["resource", "equipment"] }).notNull(),
    itemId: text().notNull(),
    rarityId: text().notNull().references(() => rarity.id, { onDelete: "restrict" }),
    trades: integer().notNull(),
    itemsTraded: bigint({ mode: "number" }).notNull(),
    goldTraded: bigint({ mode: "number" }).notNull(),
    minUnitPrice: bigint({ mode: "number" }).notNull(),
    maxUnitPrice: bigint({ mode: "number" }).notNull(),
    uniqueBuyers: integer().notNull(),
    uniqueSellers: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.itemKind, t.itemId, t.rarityId] }),
    check("dailyItemMarketStats_itemKind_check", sql`${t.itemKind} IN ('resource', 'equipment')`),
    check("dailyItemMarketStats_counts_check", sql`${t.trades} > 0 AND ${t.itemsTraded} > 0 AND ${t.goldTraded} > 0`),
    check("dailyItemMarketStats_price_check", sql`${t.minUnitPrice} > 0 AND ${t.maxUnitPrice} >= ${t.minUnitPrice}`),
    index("dailyItemMarketStats_item_index").on(t.itemKind, t.itemId, t.rarityId, t.day),
  ],
);

export const dailyEconomySnapshot = pgTable(
  "dailyEconomySnapshot",
  {
    day: day().primaryKey(),
    totalGold: bigint({ mode: "number" }).notNull(),
    ledgerTotal: bigint({ mode: "number" }).notNull(),
    playersWithGold: integer().notNull(),
    activePlayers: integer().notNull(),
    newSignups: integer().notNull(),
    capturedAt: timestamptz().notNull(),
  },
);
