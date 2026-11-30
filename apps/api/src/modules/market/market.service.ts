import { type Connection } from "../../types/db.js";
import { db } from "../../db/index.js";
import type { MarketOrder } from "@idlerpg/shared";
import * as marketRepo from "./market.repository.js"
import * as invetoryService from "../inventory/inventory.service.js"
import { badRequest, notFound } from "../../shared/errors.js";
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

export async function cancelMarketListing(userId: string, listingId: string, conn: Connection = db) {
    await conn.transaction(async (tx) => {
        const listing = await marketRepo.findListing(listingId, tx)
        if (!listing || listing.userId !== userId) throw notFound("listing_not_found");

        const inventoryId = await invetoryService.getUserInventoryId(userId, tx)

        if(listing.orderType == "buy"){
            const goldToReturn = listing.unitPrice * listing.quantity
            await invetoryService.addGold(inventoryId, goldToReturn, tx)
        }else{
            const itemId = listing.resourceId ? listing.resourceId : listing.equipmentId
            if(!itemId) throw notFound("equipment_and_resource_both_null")

            const amtToReturn = listing.quantity

            if(listing.equipmentId){
                await invetoryService.addEquipment(userId, [{equipmentId: itemId, rarityId: listing.rarityId, amount: amtToReturn}], tx)
            }else{
                await invetoryService.addResources(userId, [{resourceId: itemId, rarityId: listing.rarityId, amount: amtToReturn}], tx)
            }
        }

        await marketRepo.deleteListing(listingId, tx)
    });
}