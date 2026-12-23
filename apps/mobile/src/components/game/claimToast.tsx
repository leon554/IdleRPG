import type { ClaimData } from "@idlerpg/shared";
import { compactToast } from "../primitives/CompactToast";
import { ClaimedItemsList } from "./ClaimedItemsList";

export const showClaimToast = ({ items, xp, overCapacity }: ClaimData) =>
    compactToast.show(<ClaimedItemsList items={items} xp={xp} overCapacity={overCapacity} centered onRaised />);
