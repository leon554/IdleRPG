import { useStore } from '@/lib/store'
import { haptics } from '@/lib/haptics'
import { hapticsStore, setHapticsEnabled } from '@/stores/haptics'
import { ToggleRow } from '@/components/primitives/ToggleRow'

export default function HapticsToggle() {
    const enabled = useStore(hapticsStore, (s) => s.value)

    const toggle = async (next: boolean) => {
        await setHapticsEnabled(next)
        haptics.selection()
    }

    return <ToggleRow label='Haptic feedback' value={enabled} onValueChange={toggle} />
}
