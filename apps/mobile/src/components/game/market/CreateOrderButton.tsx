import { useState } from "react";
import { Button } from "@/components/primitives/Button";
import { CreateOrderModal } from "./CreateOrderModal";

export function CreateOrderButton() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button title="Create Listing" size="sm" fullWidth onPress={() => setOpen(true)} />
            {open && <CreateOrderModal onClose={() => setOpen(false)} />}
        </>
    );
}
