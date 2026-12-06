import { Text, View } from "react-native";
import { TextBox } from "./TextBox";
import { Button } from "./Button";

type AmountInputProps = {
    label?: string;
    placeholder?: string;
    min?: number;
    max: number;
    value: string;
    onChangeText: (text: string) => void;
    onChangeNumber: (value: number | null) => void;
};

export function AmountInput({ label, placeholder, min = 1, max, value, onChangeText, onChangeNumber }: AmountInputProps) {
    const fillMax = () => {
        onChangeText(String(max));
        onChangeNumber(max);
    };

    return (
        <View className="gap-1.5">
            {label && <Text className="text-sm font-medium text-textSecondary">{label}</Text>}
            <View className="flex-row items-stretch gap-2">
                <View className="flex-1">
                    <TextBox
                        placeholder={placeholder}
                        numeric
                        min={min}
                        max={Math.max(min, max)}
                        value={value}
                        onChangeText={onChangeText}
                        onChangeNumber={onChangeNumber}
                    />
                </View>
                <Button
                    title="Max"
                    size="sm"
                    variant="secondary"
                    className="px-4"
                    style={{ alignSelf: "stretch" }}
                    disabled={max < min}
                    onPress={fillMax}
                />
            </View>
        </View>
    );
}
