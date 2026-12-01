import { ActivityIndicator, Text } from "react-native";
import { colors } from "@/theme";
import { Card } from "./Card";
import { Button } from "./Button";

type LoadStateProps = {
    failed: boolean;
    errorMessage: string;
    onRetry: () => void;
};

export function LoadState({ failed, errorMessage, onRetry }: LoadStateProps) {
    if (!failed) return <ActivityIndicator color={colors.primary} className="mt-6" />;

    return (
        <Card className="gap-3 items-center">
            <Text className="text-textSecondary">{errorMessage}</Text>
            <Button title="Try again" size="sm" className="self-center" onPress={onRetry} />
        </Card>
    );
}
