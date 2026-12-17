import { useState } from 'react'
import { Text, View } from 'react-native'
import { HELP, type HelpBlock, type HelpTopic } from '@/content/help'
import { IconButton } from './IconButton'
import { Modal } from './Modal'

export function Block({ block }: { block: HelpBlock }) {
    if (typeof block === 'string') {
        return <Text className='text-textSecondary text-sm'>{block}</Text>
    }
    return (
        <Text className='text-textSecondary text-sm'>
            <Text className='text-textPrimary font-semibold'>{block.term}</Text>
            {'  '}{block.text}
        </Text>
    )
}

export function InfoButton({ topic, size = 16 }: { topic: HelpTopic; size?: number }) {
    const [open, setOpen] = useState(false)
    const { title, body } = HELP[topic]

    return (
        <>
            <IconButton icon='info' size={size} onPress={() => setOpen(true)} accessibilityLabel={`About ${title}`} />
            <Modal visible={open} onClose={() => setOpen(false)} title={title} className='gap-3'>
                <View className='gap-2'>
                    {body.map((block, index) => <Block key={index} block={block} />)}
                </View>
            </Modal>
        </>
    )
}
