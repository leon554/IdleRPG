import { useState } from "react";
import type { EquippedSlot } from "@idlerpg/shared";
import { Button } from "@/components/primitives/Button";
import { toast } from "@/components/primitives/Toast";
import { GEAR_LOCKED_MESSAGE } from "./messages";
import { QuickActionsModal } from "./QuickActionsModal";

type QuickActionsButtonProps = {
    categoryId: string;
    slots: EquippedSlot[];
    locked: boolean;
};

export function QuickActionsButton({ categoryId, slots, locked }: QuickActionsButtonProps) {
    const [open, setOpen] = useState(false);

    const openActions = () => {
        if (locked) toast.warning(GEAR_LOCKED_MESSAGE);
        else setOpen(true);
    };

    return (
        <>
            <Button
                title="Quick actions"
                variant="secondary"
                fullWidth
                className={`bg-surface ${locked ? "opacity-50" : ""}`}
                textClassName="text-[12px] leading-6"
                onPress={openActions}
            />
            {open && <QuickActionsModal categoryId={categoryId} slots={slots} onClose={() => setOpen(false)} />}
        </>
    );
}
