import { quests } from "../../db/schema.js";

export type DrizzleQuest = typeof quests.$inferSelect;