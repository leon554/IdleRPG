import { View, Text } from 'react-native'
import React, { useState } from 'react'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { Card } from '@/components/primitives/Card'
import { Button } from '@/components/primitives/Button'
import { randomProfileString, withRandomColor, withRandomShape } from '@/util/avatar'

export default function ProfileIconCard() {
    const [profileString, setProfileString] = useState(randomProfileString)

    return (
        <View className='gap-2'>
            <Text className='text-textSecondary font-semibold'>
                Avatar
            </Text>
            <Card className='gap-4 flex-row items-center justify-between p-3'>
                <PixelCircle profileString={profileString}/>
                <View className='gap-2 flex-row'>
                    <Button
                        title='New colour'
                        onPress={() => setProfileString(withRandomColor)}
                        size='sm'
                        variant="secondary"
                    />
                    <Button
                        title='New shape'
                        onPress={() => setProfileString(withRandomShape)}
                        size='sm'
                        variant="secondary"
                    />
                </View>
            </Card>
        </View>
    )
}
