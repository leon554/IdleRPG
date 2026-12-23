import { Card } from '@/components/primitives/Card';
import { ProgressBar } from '@/components/primitives/ProgressBar';
import { useStore } from '@/lib/store';
import { progressStore } from '@/stores/progress';
import { MAX_LEVEL, xpForLevel } from '@idlerpg/shared';

export function CategoryProgressCard({ categoryId }: { categoryId: string }) {
    const progress = useStore(progressStore, (p) => p.progress[categoryId]) ?? { categoryId, level: 1, xp: 0 };

    const levelStartXp = xpForLevel(progress.level);
    const nextLevelXp = xpForLevel(progress.level + 1);
    const maxed = progress.level >= MAX_LEVEL;
    const xpIntoLevel = progress.xp - levelStartXp;
    const xpForNextLevel = nextLevelXp - levelStartXp;

    return (
        <Card className="gap-2 p-3">
            <ProgressBar
                value={maxed ? 1 : xpIntoLevel}
                max={maxed ? 1 : xpForNextLevel}
                size="sm"
                showValue
                label={maxed ? "Max level" : `Lv ${progress.level}`}
                formatValue={() => maxed ? `${progress.xp.toLocaleString()} XP` : `${xpIntoLevel.toLocaleString()} / ${xpForNextLevel.toLocaleString()} XP`}
            />
        </Card>
    );
}
