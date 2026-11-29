import { type Connection } from "../../types/db.js";
import { db } from "../../db/index.js";
import type { MarketOrder } from "@idlerpg/shared";
import * as marketRepo from "./market.repository.js"
import * as invetoryService from "../inventory/inventory.service.js"
import { badRequest } from "../../shared/errors.js";
import { listingFee as calculateListingFee } from "./market.constants.js";
import type{ ActiveListing } from "@idlerpg/shared";


export async function createMarketListing(userId: string, orderInfo: MarketOrder, conn: Connection = db){
    if(!orderInfo.equipmentId && !orderInfo.resourceId) throw badRequest("equipment_and_resource_both_null");
    if(orderInfo.equipmentId && orderInfo.resourceId) throw badRequest("equipment_and_resource_both_not_null");
    
    await conn.transaction(async (tx) => {
        const listingFee = calculateListingFee(orderInfo.unitPrice, orderInfo.quantity)

        if(orderInfo.orderType == "sell"){
            orderInfo.equipmentId ? 
                await invetoryService.takeEquipment(userId, orderInfo.equipmentId, orderInfo.rarityId, orderInfo.quantity, tx)
                : await invetoryService.takeResources(userId, [{resourceId: orderInfo.resourceId!, rarityId: orderInfo.rarityId, amount: orderInfo.quantity}], tx)
            
            await invetoryService.takeGold(userId, listingFee, tx)
        }else{
            const buyPrice = orderInfo.unitPrice * orderInfo.quantity
            await invetoryService.takeGold(userId, buyPrice + listingFee, tx)
        }

        await marketRepo.createMarketListing(userId, orderInfo, tx)
    });
}

export async function getActiveListings(): Promise<ActiveListing[]> {
    const rows = await marketRepo.getAllListings();
    return rows.map(({ resource, equipment, ...base }) => {
        if (resource) return { ...base, type: "resource", resource, equipment: null };
        if (equipment) return { ...base, type: "equipment", equipment, resource: null };
        throw new Error(`Market listing ${base.id} has neither a resource nor equipment`);
    });
}