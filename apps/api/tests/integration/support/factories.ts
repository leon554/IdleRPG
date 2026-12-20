import type { Role } from "@idlerpg/shared";
import { eq } from "drizzle-orm";
import { db } from "../../../src/db/index.js";
import { users } from "../../../src/db/schema.js";
import { insertUser } from "../../../src/modules/auth/auth.repository.js";
import { addEquipment, addGold, addResources, getOrCreateInventoryId } from "../../../src/modules/inventory/inventory.service.js";

const UNUSED_PASSWORD_HASH = "integration-test-password-hash";
const PROFILE_STRING = "2bcd4a";

type ResourceStack = { resourceId: string; rarityId: string; amount: number };
type EquipmentStack = { equipmentId: string; rarityId: string; amount: number };

type UserOptions = {
    gold?: number;
    resources?: ResourceStack[];
    equipment?: EquipmentStack[];
    verified?: boolean;
    role?: Role;
};

let created = 0;

export async function createUser({ gold = 0, resources = [], equipment = [], verified = true, role = "player" }: UserOptions = {}) {
    created++;
    const name = `player${created}_${Math.random().toString(36).slice(2, 8)}`;
    const { id } = await insertUser({ userName: name, email: `${name}@example.test`, passwordHash: UNUSED_PASSWORD_HASH, profileString: PROFILE_STRING });

    if (verified || role !== "player") {
        await db.update(users).set({ ...(verified && { emailVerifiedAt: new Date() }), role }).where(eq(users.id, id));
    }

    await getOrCreateInventoryId(id);
    if (gold > 0) await addGold(id, gold, { type: "opening-balance" });
    await addResources(id, resources);
    await addEquipment(id, equipment);

    return { id, userName: name };
}

export const createUsers = (count: number, options: UserOptions = {}) =>
    Promise.all(Array.from({ length: count }, () => createUser(options)));
