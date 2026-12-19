import { useState } from "react";
import { Pressable } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors } from "@/theme";
import { haptics } from "@/lib/haptics";
import { CreateOrderModal } from "./CreateOrderModal";

export function CreateOrderButton() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Pressable
                onPress={() => {
                    haptics.tap();
                    setOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Create order"
                className="w-12 items-center justify-center rounded-md bg-primary active:bg-primary/80"
            >
                <Feather name="plus" size={22} color={colors.onPrimary} />
            </Pressable>
            {open && <CreateOrderModal onClose={() => setOpen(false)} />}
        </>
    );
}
