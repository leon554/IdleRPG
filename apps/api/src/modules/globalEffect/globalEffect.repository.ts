import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { globalEffects } from "../../db/schema.js";
import type { Connection } from "../../types/db.js";

export async function insertGlobalEffect(values: typeof globalEffects.$inferInsert, conn: Connection = db) {
    const [row] = await conn.insert(globalEffects).values(values).returning({ id: globalEffects.id });
    return row.id;
}

export async function deleteGlobalEffect(id: string, conn: Connection = db) {
    const rows = await conn.delete(globalEffects).where(eq(globalEffects.id, id)).returning({ id: globalEffects.id });
    return rows.length > 0;
}
