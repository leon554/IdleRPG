import { Text } from "react-native";
import { Modal, ModalFooter } from "@/components/primitives/Modal";
import { Button } from "@/components/primitives/Button";

type AnnouncementModalProps = {
    title: string;
    body: string;
    onClose: () => void;
};

export function AnnouncementModal({ title, body, onClose }: AnnouncementModalProps) {
    return (
        <Modal visible onClose={onClose} title={title} className="gap-3">
            <Text className="text-textSecondary text-sm">{body}</Text>
            <ModalFooter>
                <Button title="Got it" fullWidth onPress={onClose} />
            </ModalFooter>
        </Modal>
    );
}
