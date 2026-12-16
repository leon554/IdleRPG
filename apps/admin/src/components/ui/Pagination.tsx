import { formatNumber } from "../../lib/format";
import { Button } from "./Button";

type PaginationProps = {
    page: number;
    pageSize: number;
    total: number;
    isLoading: boolean;
    onPageChange: (page: number) => void;
};

export function Pagination({ page, pageSize, total, isLoading, onPageChange }: PaginationProps) {
    const lastPage = Math.max(1, Math.ceil(total / pageSize));
    const from = total > 0 ? (page - 1) * pageSize + 1 : 0;
    const to = Math.min(total, page * pageSize);

    return (
        <div className="mt-3 flex items-center justify-between text-sm text-textMuted">
            <span>{isLoading ? "Loading…" : `${formatNumber(from)}–${formatNumber(to)} of ${formatNumber(total)}`}</span>
            <div className="flex gap-2">
                <Button variant="secondary" disabled={page <= 1 || isLoading} onClick={() => onPageChange(page - 1)}>
                    Previous
                </Button>
                <Button variant="secondary" disabled={page >= lastPage || isLoading} onClick={() => onPageChange(page + 1)}>
                    Next
                </Button>
            </div>
        </div>
    );
}
