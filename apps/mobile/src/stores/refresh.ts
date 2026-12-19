import { statsStore, loadStats } from "./stats";
import { taskStore, loadActiveTask } from "./task";
import { inventoryStore, loadInventory } from "./inventory";
import { loadProgress, progressStore } from "./progress";
import { equipmentStore, loadEquipment } from "./equipment";
import { loadMarket, marketStore } from "./market";
import { leaderboardStore } from "./leaderboard";
import { loadNotifications, notificationStore } from "./notifications";
import { loadQuests, questStore } from "./quests";
import { loadLottery, lotteryStore } from "./lottery";
import { globalEffectsStore, loadGlobalEffects } from "./globalEffects";

const loaders = {
    stats: loadStats,
    task: loadActiveTask,
    inventory: loadInventory,
    progress: loadProgress,
    equipment: loadEquipment,
    market: loadMarket,
    notifications: loadNotifications,
    quests: loadQuests,
    lottery: loadLottery,
    globalEffects: loadGlobalEffects,
} as const;

const stores = [statsStore, taskStore, inventoryStore, progressStore, equipmentStore, marketStore, leaderboardStore, notificationStore, questStore, lotteryStore, globalEffectsStore];

type Slice = keyof typeof loaders;

export const refresh = (...slices: Slice[]) =>
    Promise.all(slices.map((slice) => loaders[slice]()));

export const refreshAll = () => refresh(...(Object.keys(loaders) as Slice[]));

export const resetAllStores = () => stores.forEach((store) => store.reset());
