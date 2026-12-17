import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Card } from "../primitives/Card";

type AuthCardProps = {
    title: string;
    subtitle?: ReactNode;
    children: ReactNode;
};

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
    return (
        <Card className="gap-4 p-6 w-[80%]">
            <View className="gap-1 items-center">
                <Text className="text-2xl font-bold text-textPrimary">{title}</Text>
                {subtitle && <Text className="text-sm text-textSecondary text-center">{subtitle}</Text>}
            </View>
            {children}
        </Card>
    );
}
