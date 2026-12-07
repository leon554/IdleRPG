import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { colors } from '@/theme'
import { HELP, type HelpBlock, type HelpTopic } from '@/content/help'
import { Modal } from './Modal'

function Block({ block }: { block: HelpBlock }) {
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
            <Pressable
                onPress={() => setOpen(true)}
                hitSlop={10}
                accessibilityRole='button'
                accessibilityLabel={`About ${title}`}
                className='active:opacity-60'
            >
                <Feather name='info' size={size} color={colors.textMuted} />
            </Pressable>
            <Modal visible={open} onClose={() => setOpen(false)} title={title} className='gap-3'>
                <View className='gap-2'>
                    {body.map((block, index) => <Block key={index} block={block} />)}
                </View>
            </Modal>
        </>
    )
}
