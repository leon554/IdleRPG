import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { Card } from '@/components/primitives/Card'
import { LinkRow } from '@/components/primitives/LinkRow'
import { DISCORD_URL, openExternalUrl } from '@/lib/siteLinks'

const DISCORD_BLURPLE = '#5865F2'

export default function DiscordCard() {
    return (
        <Card>
            <LinkRow
                label='Join our Discord'
                hint='Chat with other players and get updates'
                icon={<MaterialIcons name='discord' size={22} color={DISCORD_BLURPLE} />}
                onPress={() => openExternalUrl(DISCORD_URL)}
            />
        </Card>
    )
}
