import type { APIGetQuestReturn, EffectStrength, ItemRef, PriceRange, QuestId, ResourceDef, UnequipGroup } from "./gameData/index.js";

export * from "./gameData/index.js"
export * from "./errors.js"
export * from "./avatar.js"
export * from "./admin.js"
export * from "./economy.js"

export type HealthResponse = {
    status: 'ok' | 'error';
    db: 'up' | 'down';
    timestamp: string;
};

export type StringValidationParams = {
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  trim?: boolean; 
  lowerCase?: boolean;
};

export type BanFields<D = Date> = {
    bannedAt: D | null;
    banReason: string | null;
    bannedUntil: D | null;
};

export const isBanned = (ban: Pick<BanFields<Date | string>, "bannedAt" | "bannedUntil">, now: Date = new Date()): boolean =>
    ban.bannedAt !== null && (ban.bannedUntil === null || new Date(ban.bannedUntil).getTime() > now.getTime());

export const ROLES = ["player", "admin"] as const;
export type Role = (typeof ROLES)[number];

export type AuthUser = BanFields & {
  id: string;
  emailVerifiedAt: Date | null;
  role: Role;
};

export type AuthRow = BanFields & {
    sessionId: string;
    expiresAt: Date;
    id: string;
    emailVerifiedAt: Date | null;
    role: Role;
}

export type User = BanFields & {
    id: string;
    userName: string;
    email: string;
    passwordHash: string;
    emailVerifiedAt: Date | null;
    createdAt: Date;
    profileString: string;
    role: Role;
}

export type AuthState = "Logged-Out" | "Signed-In-Email-Verified" | "Signed-In-Email-Not-Verified" | "Signed-In-Banned"

export type UpdateProfileStringRequest = { profileString: string };
export type UpdateProfileStringResult = { profileString: string; gold: number };

export type GatheringGroup = {
    id: string,
    name: string,
    mainResource: {
        id: string;
        categoryId: string;
        itemName: string;
        tier: number;
        progressRequirement: number;
        qualityRequirement: number;
        yieldRequirement: number;
        vendorPrice: number;
    },
    levelRequirement: number,
    category: string,
    categoryId: string,
    secondaryResources: {
        dropChance: number,
        resource: ResourceDef
    }[]
}

export type Equipment = {
    id: string;
    name: string;
    categoryIds: string[];
    typeId: string;
    tier: number;
    levelRequirement: number;
    vendorPrice: number;
};

export type EquipmentStats = {
    equipmentId: string;
    rarityId: string;
    progress: number;
    quality: number;
    yield: number;
    gatheringPoints: number;
    effectType?: string,
    effectStregth?: number
}

export type Recipe = {
    recipe: RecipeInfo,
    categoryName: string,
    categoryId: string,
    outputEquipment: Equipment | null,
    outputResource: Resource | null,
    requiredResources: {
        resourceId: string,
        name: string,
        amount: number
    }[]
    stats: Omit<EquipmentStats, "equipmentId">[]
}

export type Action = {
    id: string;
    name: string;
    yieldMultiplier: number;
    qualityMultiplier: number;
    progressMultiplier: number;
    gatheringPointCost: number;
    delaySeconds: number;
};

export type CategoryStats = {
    progress: number;
    quality: number;
    yield: number;
    gatheringPoints: number;
};

export type GlobalEffect = {
    id: string;
    effect: EffectStrength;
    categoryId: string | null;
    startsAt: string;
    expiresAt: string;
};

export type RecipeInput = { resourceId: string; rarityId: string };

export type TaskTarget =
    | { type: "gather"; gatheringGroupId: string }
    | { type: "craft"; recipeId: string; craftCount: number; inputs: RecipeInput[] };

export type TaskActionEntry = Action & { position: number };

export type RecipeInfo = {
    id: string;
    name: string;
    categoryId: string;
    outputEquipmentId: string | null;
    outputResourceId: string | null;
    outputQuantity: number;
    levelRequirement: number;
    progressRequirement: number;
    qualityRequirement: number;
};

export type ActiveTaskRecipe = RecipeInfo;

export type ActiveTaskRequiredResource = {
    resourceId: string;
    name: string;
    amount: number;
};

type ActiveTaskBase = {
    id: string;
    userId: string;
    craftCount: number | null;
    completedCount: number;
    startTime: Date;
    lastClaimedAt: Date;
    cycleMs: number;
    categoryId: string;
    actions: TaskActionEntry[];
};

export type GatherActiveTask = ActiveTaskBase & {
    taskType: "gathering";
    gatheringGroupId: string;
    recipeId: null;
};

export type CraftActiveTask = ActiveTaskBase & {
    taskType: "crafting";
    gatheringGroupId: null;
    recipeId: string;
    recipe: ActiveTaskRecipe;
    requiredResources: ActiveTaskRequiredResource[];
    inputs: RecipeInput[];
};

export type ActiveTask = GatherActiveTask | CraftActiveTask;

export type Resource = {
    id: string;
    categoryId: string;
    itemName: string;
    tier: number;
    progressRequirement: number;
    qualityRequirement: number;
    yieldRequirement: number;
    vendorPrice: number;
};

export type Rarity = {
    id: string;
    name: string;
    tier: number;
    color: string;
    odds: number;
};
export type CategoryProgress = { categoryId: string, level: number; xp: number };

export type PlayerProgress = { progress: CategoryProgress[]; questsCompleted: number };

export type LeaderboardEntry = { rank: number; userId: string; userName: string; profileString: string; totalXp: number; totalLevel: number };

export type Leaderboard = { top: LeaderboardEntry[]; me: LeaderboardEntry | null };

export type ClaimedItem =
    | { type: "resource"; resource: Resource; rarity: Rarity; amount: number }
    | { type: "equipment"; equipment: Equipment; rarity: Rarity; amount: number };

export type ClaimData = {
    cyclesClaimed: number;
    successfulCycles: number;
    items: ClaimedItem[];
    nextCycleAt: Date;
    taskEnded: boolean;
    xp: number;
    overCapacity: boolean;
};

export type ClaimResult = {
   claimResult: ClaimData;
   activeTask: ActiveTask | null
   stats: Record<string, CategoryStats>;
   inventory: Inventory
   progress: CategoryProgress[]
   quests: APIGetQuestReturn
};


export type MarketNotificationItem = { type: "resource" | "equipment"; id: string; rarityId: string };

export type NotificationPayloads = {
    market_order_filled: {
        listingId: string;
        orderType: OrderType;
        item: MarketNotificationItem;
        quantity: number;
        unitPrice: number;
        total: number;
        remainingQuantity: number;
    };
    market_private_offer: {
        listingId: string;
        orderType: OrderType;
        item: MarketNotificationItem;
        fromUserName: string;
        quantity: number;
        unitPrice: number;
    };
    market_order_expired: {
        listingId: string;
        orderType: OrderType;
        item: MarketNotificationItem;
        originalQuantity: number;
        unfilledQuantity: number;
        unitPrice: number;
        goldReturned: number;
    };
    task_expired: ClaimData;
    craft_finished: ClaimData & { recipeName: string; completedCount: number; craftCount: number };
    announcement: { title: string; body: string };
    quest_unlocked: { questIds: QuestId[] };
    global_effect_started: GlobalEffect;
    lottery_drawn: {
        lotteryNumber: number;
        ticketsBought: number;
        totalTickets: number;
        place: number | null;
        goldWon: number;
    };
};

export type NotificationType = keyof NotificationPayloads;

export type Notification = {
    [T in NotificationType]: { id: string; type: T; payload: NotificationPayloads[T]; createdAt: Date };
}[NotificationType];

export type ResourceStack = { type: "resource"; resource: Resource; rarity: Rarity; quantity: number };
export type EquipmentStack = {
    type: "equipment";
    equipment: Equipment;
    rarity: Rarity;
    quantity: number;
    stats: CategoryStats | null;
};
export type ItemStack = ResourceStack | EquipmentStack;

export type Inventory = {
    gold: number;
    maxSpace: number;
    usedSpace: number;
    resources: ResourceStack[];
    equipment: EquipmentStack[];
};

export type MarketOrder = {
    orderType: "buy" | "sell"
    equipmentId: string | null,
    resourceId: string | null,
    rarityId: string
    quantity: number
    unitPrice: number
    targetUsername?: string | null
}

export type CreateListingResult = { filled: number; listed: number };

export type SwapItem = { resourceId: string; rarityId: string };

export type MarketSwapRequest = {
    from: SwapItem;
    to: SwapItem;
    amount: number;
    minOutput: number;
};

export type MarketSwapResult = { sold: number; gross: number; fee: number; output: number; goldLeft: number };

export type PricePoint = {
    bucket: string;
    avg: number;
    low: number;
    high: number;
    volume: number;
    trades: number;
};

export type PriceHistory = {
    range: PriceRange;
    bucketMs: number;
    points: PricePoint[];
};

export type Trade = {
    listingId: string,
    sellerId: string,
    buyerId: string,
    equipmentId: string | null
    resourceId: string | null,
    rarityId: string,
    unitPrice: number,
    tradedAt?: Date,
    quantity: number,
    wasPrivate: boolean,
}


export type RecentTrades = {
    id: string,
    listingId: string | null,
    sellerUsername: string | null,
    buyerUsername: string | null,
    equipmentId: string | null
    resourceId: string | null,
    rarityId: string,
    unitPrice: number,
    tradedAt?: Date,
    quantity: number,
    wasPrivate: boolean,
}

export type PlayerTrade = {
    id: string;
    side: OrderType;
    item: ItemRef & { name: string };
    rarity: Rarity;
    quantity: number;
    unitPrice: number;
    otherPlayerName: string | null;
    wasPrivate: boolean;
    tradedAt: Date;
};

export type PlayerTradePage = { trades: PlayerTrade[]; nextCursor: string | null };

export type VendorSellRequest = {
    itemType: "resource" | "equipment";
    itemId: string;
    rarityId: string;
    quantity: number;
};

export type VendorSellResult = {
    goldEarned: number;
    gold: number;
    remainingQuantity: number;
};

export type Slot = { id: string; name: string; categoryId: string; equipmentTypeId: string };

export type EquippedItem = { equipment: Equipment; rarity: Rarity; stats: CategoryStats };

export type EquippedSlot = { slot: Slot; equipped: EquippedItem | null };

export type EquipRequest = { slotId: string; equipmentId: string; rarityId: string };
export type EquipBestRequest = { categoryId: string };
export type UnequipRequest = { slotId: string };
export type UnequipGroupRequest = { categoryId: string; group: UnequipGroup };

export type QuestProgress = { questId: string; progress: Record<string, number>; claimedAt: string | null };
export type ClaimQuestRequest = { questId: string };

export type OrderType = "buy" | "sell";
type ActiveListingBase = {
    id: string;
    userId: string;
    userName: string;
    orderType: OrderType;
    rarity: Rarity;
    originalQuantity: number;
    quantity: number;
    unitPrice: number;
    listedAt: Date;
    expiresAt: Date;
    targetUserId: string | null;
    targetUserName: string | null;
};


export type ActiveListing = ActiveListingBase & (
    | { type: "resource"; resource: Resource; equipment: null }
    | { type: "equipment"; equipment: Equipment; resource: null }
);

export type MarketSideSummary = { bestPrice: number; quantity: number; listings: number };

export type MarketSummary = {
    item: { type: "resource" | "equipment"; id: string; name: string };
    rarity: Rarity;
    buy: MarketSideSummary | null;
    sell: MarketSideSummary | null;
};

export type LotteryOverview = {
    id: string;
    number: number;
    drawTime: Date;
    ticketPrice: number;
    maxUserTickets: number;
    totalTickets: number;
    prizePool: number;
    yourTickets: number;
};

export type LotteryResult = {
    id: string;
    number: number;
    drawnAt: Date;
    totalTickets: number;
    prizePool: number;
    topPrize: number | null;
    winnerName: string | null;
    wonTopPrize: boolean;
    yourTickets: number;
};

export type APIGetLotteryReturn = {
    current: LotteryOverview | null;
    history: LotteryResult[];
};

export type MarketStats = {
    goldCount: number;
    itemCount: number;
    tradeCount: number;
}