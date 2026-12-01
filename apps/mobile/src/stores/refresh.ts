import { statsStore, loadStats } from "./stats";
import { taskStore, loadActiveTask } from "./task";
import { inventoryStore, loadInventory } from "./inventory";
import { loadProgress, progressStore } from "./progress";
import { equipmentStore, loadEquipment } from "./equipment";
import { loadListings, marketStore } from "./market";
import { leaderboardStore } from "./leaderboard";

const loaders = {
    stats: loadStats,
    task: loadActiveTask,
    inventory: loadInventory,
    progress: loadProgress,
    equipment: loadEquipment,
    market: loadListings,
} as const;

const stores = [statsStore, taskStore, inventoryStore, progressStore, equipmentStore, marketStore, leaderboardStore];

export type Slice = keyof typeof loaders;

export const refresh = (...slices: Slice[]) =>
    Promise.all(slices.map((slice) => loaders[slice]()));

export const refreshAll = () => refresh(...(Object.keys(loaders) as Slice[]));

export const resetAllStores = () => stores.forEach((store) => store.reset());
