import { Button } from "../primitives/Button";
import { useCountdown } from "@/hooks/useCountdown";

type ResendButtonProps = {
    availableAt: number;
    loading: boolean;
    onPress: () => void;
};

export function ResendButton({ availableAt, loading, onPress }: ResendButtonProps) {
    const secondsLeft = useCountdown(availableAt);

    return (
        <Button
            title={secondsLeft > 0 ? `Resend code (${secondsLeft}s)` : "Resend code"}
            variant="secondary"
            fullWidth
            loading={loading}
            disabled={secondsLeft > 0}
            onPress={onPress}
        />
    );
}
