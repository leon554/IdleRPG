import { View, Text } from 'react-native'
import type { ReactNode } from 'react'
import { withRandomColor, withRandomShape } from '@idlerpg/shared'
import { PixelCircle } from '@/components/primitives/PixelCircle'
import { Card } from '@/components/primitives/Card'
import { Button } from '@/components/primitives/Button'

type ProfileIconCardProps = {
    profileString: string;
    onChange: (profileString: string) => void;
    footer?: ReactNode;
    labelInside?: boolean;
};

export default function ProfileIconCard({ profileString, onChange, footer, labelInside = false }: ProfileIconCardProps) {
    const label = <Text className='text-textSecondary font-semibold'>Avatar</Text>
    return (
        <View className='gap-2'>
            {!labelInside && label}
            <Card className='gap-3 p-3'>
                {labelInside && label}
                <View className='flex-row items-center justify-between gap-4'>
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
                </View>
                {footer}
            </Card>
        </View>
    )
}
