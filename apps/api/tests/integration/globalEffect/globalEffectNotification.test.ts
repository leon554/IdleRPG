import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../../src/db/index.js";
import { notification } from "../../../src/db/schema.js";
import { createGlobalEffect, deleteGlobalEffect } from "../../../src/modules/globalEffect/globalEffect.service.js";
import { findUnpushedNotifications } from "../../../src/modules/notification/notification.repository.js";
import { dismissNotification, getPendingNotifications } from "../../../src/modules/notification/notification.service.js";
import { createUser, createUsers } from "../support/factories.js";

const HOUR_MS = 3_600_000;

const createEffect = (startsAt: Date | null = null) =>
    createGlobalEffect({ effectId: "xp_boost", percent: 25, categoryId: null, startsAt, durationHours: 24 });

describe("global effect notifications", () => {
    it("shows an effect that starts now to every player", async () => {
        const players = await createUsers(2);
        const [effect] = await createEffect();

        for (const player of players) {
            const notes = await getPendingNotifications(player.id);
            expect(notes).toHaveLength(1);
            expect(notes[0]).toMatchObject({ type: "global_effect_started", payload: effect });
        }
    });

    it("hides a scheduled effect until it starts", async () => {
        const player = await createUser();
        await createEffect(new Date(Date.now() + HOUR_MS));
        expect(await getPendingNotifications(player.id)).toEqual([]);

        const [note] = await db.select().from(notification);
        await dismissNotification(player.id, note.id);
        await db.update(notification).set({ createdAt: new Date(Date.now() - 1000) }).where(eq(notification.id, note.id));
        expect(await getPendingNotifications(player.id)).toHaveLength(1);
    });

    it("stops showing once the effect has ended", async () => {
        const player = await createUser();
        await createEffect();
        await db.update(notification).set({ createdAt: new Date(Date.now() - 2 * HOUR_MS), expiresAt: new Date(Date.now() - HOUR_MS) });

        expect(await getPendingNotifications(player.id)).toEqual([]);
    });

    it("is dismissed per player", async () => {
        const [first, second] = await createUsers(2);
        await createEffect();
        const [note] = await getPendingNotifications(first.id);

        await dismissNotification(first.id, note.id);

        expect(await getPendingNotifications(first.id)).toEqual([]);
        expect(await getPendingNotifications(second.id)).toHaveLength(1);
    });

    it("removes only the deleted effect's notification", async () => {
        const player = await createUser();
        const [first] = await createEffect();
        const effects = await createEffect();
        const kept = effects.find((e) => e.id !== first.id)!;

        await deleteGlobalEffect(first.id);

        const notes = await getPendingNotifications(player.id);
        expect(notes.map((n) => n.payload)).toEqual([kept]);
    });

    it("is never picked up by the push job", async () => {
        await createUser();
        await createEffect();

        expect(await findUnpushedNotifications(new Date(Date.now() - HOUR_MS), 10)).toEqual([]);
    });
});
