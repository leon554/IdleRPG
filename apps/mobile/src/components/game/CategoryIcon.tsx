import type { CategoryDef, CategoryId, EquipmentId, ResourceId } from '@idlerpg/shared'
import type { ItemRef } from '@/util/items'
import { ItemIcon } from './item/ItemIcon'

const ICON_SIZE = 32

const resource = (id: ResourceId): ItemRef => ({ type: 'resource', id })
const equipment = (id: EquipmentId): ItemRef => ({ type: 'equipment', id })

const CATEGORY_ICONS: Record<CategoryId, ItemRef> = {
    mining: resource('cobalt'),
    logging: resource('maple_log'),
    foraging: resource('hemp'),
    hunting: resource('deer_hide'),
    smithing: resource('cobalt_bar'),
    woodworking: resource('maple_planks'),
    tooling: equipment('cobalt_hammer'),
    tailoring: resource('hemp_cloth'),
    leatherworking: resource('soft_leather'),
    jewelcrafting: equipment('tanzanite_ring'),
}

const CATEGORY_TYPE_ICONS: Record<CategoryDef['type'], ItemRef> = {
    gathering: equipment('cobalt_pickaxe'),
    crafting: equipment('cobalt_hammer'),
}

export const CategoryIcon = ({ id }: { id: CategoryId }) => <ItemIcon item={CATEGORY_ICONS[id]} size={ICON_SIZE} />

export const CategoryTypeIcon = ({ type }: { type: CategoryDef['type'] }) => <ItemIcon item={CATEGORY_TYPE_ICONS[type]} size={ICON_SIZE} />
