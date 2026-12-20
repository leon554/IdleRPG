import { useStore } from '@/lib/store'
import { haptics } from '@/lib/haptics'
import { compactToastsStore, setCompactToastsEnabled } from '@/stores/toasts'
import { ToggleRow } from '@/components/primitives/ToggleRow'

export default function CompactToastsToggle() {
    const enabled = useStore(compactToastsStore, (s) => s.value)

    const toggle = async (next: boolean) => {
        haptics.selection()
        await setCompactToastsEnabled(next)
    }

    return (
        <ToggleRow
            label='Claim popups'
            hint='Item summaries above the active task'
            value={enabled}
            onValueChange={toggle}
        />
    )
}
