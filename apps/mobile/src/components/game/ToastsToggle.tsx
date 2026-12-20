import { useStore } from '@/lib/store'
import { haptics } from '@/lib/haptics'
import { setToastsEnabled, toastsStore } from '@/stores/toasts'
import { ToggleRow } from '@/components/primitives/ToggleRow'

export default function ToastsToggle() {
    const enabled = useStore(toastsStore, (s) => s.value)

    const toggle = async (next: boolean) => {
        haptics.selection()
        await setToastsEnabled(next)
    }

    return (
        <ToggleRow
            label='Toasts'
            hint='Errors and warnings always show'
            value={enabled}
            onValueChange={toggle}
        />
    )
}
