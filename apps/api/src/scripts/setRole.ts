import { eq } from "drizzle-orm";
import { ROLES, type Role } from "@idlerpg/shared";
import { db, pool } from "../db/index.js";
import { users } from "../db/schema.js";

const isRole = (value: string): value is Role => (ROLES as readonly string[]).includes(value);

async function main() {
    const [email, role] = process.argv.slice(2);
    if (!email || !role || !isRole(role)) {
        console.error(`Usage: npm run admin:set-role -- <email> <${ROLES.join("|")}>`);
        process.exitCode = 1;
        return;
    }

    const updated = await db.update(users)
        .set({ role })
        .where(eq(users.email, email.trim().toLowerCase()))
        .returning({ userName: users.userName, role: users.role });

    if (updated.length === 0) {
        console.error(`No user with email ${email}`);
        process.exitCode = 1;
        return;
    }
    console.log(`${updated[0].userName} is now ${updated[0].role}`);
}

main()
    .catch((err) => {
        console.error("set-role failed", err);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
