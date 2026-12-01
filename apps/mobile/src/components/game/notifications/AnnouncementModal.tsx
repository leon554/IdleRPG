import { Text } from "react-native";
import { Modal } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";

type AnnouncementModalProps = {
    title: string;
    body: string;
    onClose: () => void;
};

export function AnnouncementModal({ title, body, onClose }: AnnouncementModalProps) {
    return (
        <Modal visible onClose={onClose} className="gap-3">
            <Text className="text-textPrimary text-lg font-semibold">{title}</Text>
            <Text className="text-textSecondary text-sm">{body}</Text>
            <Button title="Got it" fullWidth onPress={onClose} />
        </Modal>
    );
}
