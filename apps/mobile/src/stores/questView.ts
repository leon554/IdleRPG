import { QUEST_TRACK_IDS, type QuestTrackId } from "@idlerpg/shared";
import { createStore } from "@/lib/store";
import { readPreference, writePreference } from "@/lib/preferences";

const KEY = "lastViewedQuestTrack";

export const questViewStore = createStore<{ track: QuestTrackId | null }>({ track: null });

const isTrack = (value: string | null): value is QuestTrackId => QUEST_TRACK_IDS.includes(value as QuestTrackId);

export const loadLastViewedQuestTrack = async () => {
    const stored = await readPreference(KEY).catch(() => null);
    if (isTrack(stored)) questViewStore.setState({ track: stored });
};

export const setLastViewedQuestTrack = (track: QuestTrackId) => {
    questViewStore.setState({ track });
    writePreference(KEY, track).catch(() => {});
};
