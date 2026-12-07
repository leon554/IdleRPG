import { View, Text } from 'react-native'
import React from 'react'
import { withRandomColor, withRandomShape } from '@idlerpg/shared'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { Card } from '@/components/primitives/Card'
import { Button } from '@/components/primitives/Button'

type ProfileIconCardProps = {
    profileString: string;
    onChange: (profileString: string) => void;
};

export default function ProfileIconCard({ profileString, onChange }: ProfileIconCardProps) {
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
                        onPress={() => onChange(withRandomColor(profileString))}
                        size='sm'
                        variant="secondary"
                    />
                    <Button
                        title='New shape'
                        onPress={() => onChange(withRandomShape(profileString))}
                        size='sm'
                        variant="secondary"
                    />
                </View>
            </Card>
        </View>
    )
}
