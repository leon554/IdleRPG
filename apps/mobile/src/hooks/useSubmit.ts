import { useRef, useState } from "react";
import { toast } from "@/components/primitives/Toast";
import { errorMessage } from "@/lib/api-service-layer/errors";

export function useSubmit(action: () => Promise<void>) {
    const [submitting, setSubmitting] = useState(false);
    const inFlight = useRef(false);

    const submit = async () => {
        if (inFlight.current) return;
        inFlight.current = true;
        setSubmitting(true);
        try {
            await action();
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            inFlight.current = false;
            setSubmitting(false);
        }
    };

    return { submitting, submit };
}
