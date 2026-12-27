import { CATEGORIES, GATHERING_GROUPS, unitSellPrice, type CategoryStats, type GatheringGroup, type ItemStack, type CategoryId } from "@idlerpg/shared"
import { itemRefOf } from "./items"

export namespace GameDataUtil{
    export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[]
    export const GATHERING_CATEGORY_IDS = CATEGORY_IDS.filter(id => CATEGORIES[id].type === "gathering")
    export const CRAFTING_CATEGORY_IDS = CATEGORY_IDS.filter(id => CATEGORIES[id].type === "crafting")

    export const byTierThenName = <T,>(tier: (item: T) => number, name: (item: T) => string) =>
        (a: T, b: T) => tier(a) - tier(b) || name(a).localeCompare(name(b))

    export const byTierThenDefinition = <T,>(tier: (item: T) => number, id: (item: T) => string, definitions: object) => {
        const order = new Map(Object.keys(definitions).map((key, index) => [key, index]))
        const position = (item: T) => order.get(id(item)) ?? order.size
        return (a: T, b: T) => tier(a) - tier(b) || position(a) - position(b)
    }

    const byGatheringGroupTier = byTierThenDefinition<GatheringGroup>((g) => g.mainResource.tier, (g) => g.id, GATHERING_GROUPS)

    export function getGGPerCategoryMap(gatheringGroups: GatheringGroup[]){
        const map: Map<string, GatheringGroup[]> = new Map()
        gatheringGroups?.forEach(g => {
            const prev = map.get(g.categoryId)
            if(prev){
                prev.push(g)
            }else{
                map.set(g.categoryId, [g])
            }
        })
        map.forEach((groups) => groups.sort(byGatheringGroupTier))
        return Object.fromEntries(map); 
    }

    export function roundToSignificant(value: number, sigDigits = 2): number {
        if (value === 0 || !Number.isFinite(value)) return value;

        const magnitude = Math.floor(Math.log10(Math.abs(value)));
        const decimals = Math.max(0, sigDigits - 1 - magnitude);

        return Number(value.toFixed(decimals));
    }

    export const formatDuration = (ms: number, noSeconds?: boolean): string => {
        const totalSeconds = Math.max(0, Math.floor(ms / 1000));

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) return `${hours}h ${minutes}m`;
        if (noSeconds) return `${minutes}m`;
        if (minutes > 0) return `${minutes}m ${seconds}s`;
        return `${seconds}s`;
    };

    export const formatCountdown = (ms: number): string => {
        const days = Math.floor(Math.max(0, ms) / 86_400_000);
        return days > 0 ? `${days}d ${Math.floor((ms % 86_400_000) / 3_600_000)}h` : formatDuration(ms, true);
    };

    export const formatDurationToHours = (ms: number): string => {
        return `${Math.ceil(ms/1000/60/60)}h`;
    };

    export function getVendorSellPrice(stack: ItemStack){
        const vendorPrice = stack.type == "equipment" ? stack.equipment.vendorPrice : stack.resource.vendorPrice
        return unitSellPrice(vendorPrice, stack.rarity.tier)
    }

    export function statDiff(next: CategoryStats, current: CategoryStats): CategoryStats {
        return {
            progress: next.progress - current.progress,
            quality: next.quality - current.quality,
            yield: next.yield - current.yield,
            gatheringPoints: next.gatheringPoints - current.gatheringPoints,
        };
    }

    const COMPACT_UNITS = [
        { value: 1_000_000_000, suffix: "B" },
        { value: 1_000_000, suffix: "M" },
        { value: 1_000, suffix: "K" },
    ] as const;

    export function formatCompactNumber(value: number, decimals = 1): string {
        if (!Number.isFinite(value)) return String(value);

        const sign = value < 0 ? "-" : "";
        const abs = Math.abs(value);
        const unit = COMPACT_UNITS.find((u) => abs >= u.value);

        const scaled = unit ? abs / unit.value : abs;
        const factor = 10 ** decimals;
        const truncated = Math.floor(scaled * factor + 1e-9) / factor;

        return `${sign}${Number(truncated.toFixed(decimals))}${unit?.suffix ?? ""}`;
    }

    export function groupItemStacksByItemId(stacks: ItemStack[]){
        const map = new Map<string, ItemStack[]>()

        stacks.forEach(s => {
            const id = itemRefOf(s).id
            map.set(id, [...(map.get(id) ?? []), s])
        })

        return Array.from(map.values())
    }

    export function capitalize(str: string): string {
        if (!str) return str;
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    export function categoryName(categoryId: string): string {
        return Object.hasOwn(CATEGORIES, categoryId)
            ? CATEGORIES[categoryId as CategoryId].name
            : capitalize(categoryId);
    }

    export function formatEquipmentCategories(categoryIds: string[]): string {
        return categoryIds.length === 0 ? "Any category" : categoryIds.map(categoryName).join(", ");
    }

    export function formatDateTime(value: Date | string | number): string {
        const date = new Date(value);
        const pad = (n: number) => String(n).padStart(2, "0");
        return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }
}