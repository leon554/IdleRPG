import { createStore } from "@/lib/store";
import { readPreference, writePreference } from "@/lib/preferences";
import type { ItemRef } from "@/util/items";
import { getPushPermissionState, requestPushPermission, syncPushToken, type PushPermissionState } from "@/lib/push";

const SHOWN_KEY = "pushPromptShown";
const PROMPT_DELAY_MS = 600;

export type PushPromptGathering = { item: ItemRef; name: string };

export const pushPromptStore = createStore<{ visible: boolean; gathering: PushPromptGathering | null }>({ visible: false, gathering: null });

let checking = false;

export const maybeAskForPush = async (gathering: PushPromptGathering | null = null) => {
    if (checking || pushPromptStore.getState().visible) return;
    checking = true;
    try {
        const state = await getPushPermissionState();
        if (state === "granted") {
            syncPushToken().catch(() => {});
            return;
        }
        if (state !== "undetermined") return;
        if (await readPreference(SHOWN_KEY)) return;
        setTimeout(() => pushPromptStore.setState({ visible: true, gathering }), PROMPT_DELAY_MS);
    } finally {
        checking = false;
    }
};

const close = async () => {
    pushPromptStore.setState({ visible: false });
    await writePreference(SHOWN_KEY, "shown");
};

export const acceptPushPrompt = async (): Promise<PushPermissionState> => {
    await close();
    return requestPushPermission();
};

export const declinePushPrompt = close;

export const resetPushPromptForTesting = () => writePreference(SHOWN_KEY, "");
