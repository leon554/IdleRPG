import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { isBanned, type AdminUserPage, type AdminUserSummary } from "@idlerpg/shared";
import { errorMessage, request } from "../lib/api";
import { formatDate, formatNumber } from "../lib/format";
import { Badge, Button, Card, Empty, ErrorText, Table, cell, inputClass } from "../components/ui";

const SEARCH_DEBOUNCE_MS = 300;

export function StatusBadges({ user }: { user: Pick<AdminUserSummary, "role" | "emailVerifiedAt" | "bannedAt" | "bannedUntil"> }) {
    return (
        <span className="inline-flex gap-1">
            {user.role === "admin" && <Badge tone="primary">Admin</Badge>}
            {isBanned(user) && <Badge tone="danger">{user.bannedUntil ? "Banned" : "Banned permanently"}</Badge>}
            {!user.emailVerifiedAt && <Badge tone="warning">Unverified</Badge>}
        </span>
    );
}

export function UsersPage() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const search = params.get("search") ?? "";
    const page = Math.max(1, Number(params.get("page")) || 1);

    const [input, setInput] = useState(search);
    const [data, setData] = useState<AdminUserPage | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const id = setTimeout(() => {
            if (input.trim() === search) return;
            setParams(input.trim() ? { search: input.trim() } : {}, { replace: true });
        }, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(id);
    }, [input, search, setParams]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        const query = new URLSearchParams({ page: String(page), ...(search ? { search } : {}) });
        request<AdminUserPage>(`/admin/users?${query}`)
            .then((res) => !cancelled && setData(res))
            .catch((err) => !cancelled && setError(errorMessage(err)))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [search, page]);

    const goToPage = (next: number) => setParams({ ...(search ? { search } : {}), page: String(next) });
    const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
    const from = data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0;
    const to = data ? Math.min(data.total, data.page * data.pageSize) : 0;

    return (
        <Card
            title="Players"
            actions={data && <span className="text-xs text-textMuted">{formatNumber(data.total)} total</span>}
        >
            <input
                className={`${inputClass} mb-3`}
                placeholder="Search by username or email"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoFocus
            />
            {error && <ErrorText>{error}</ErrorText>}
            {data && data.users.length === 0 && <Empty>No players match.</Empty>}
            {data && data.users.length > 0 && (
                <Table head={["Username", "Email", "Status", "Created", "Last login"]}>
                    {data.users.map((u) => (
                        <tr key={u.id} className="cursor-pointer hover:bg-surfaceRaised" onClick={() => navigate(`/users/${u.id}`)}>
                            <td className={`${cell} font-medium text-textPrimary`}>{u.userName}</td>
                            <td className={`${cell} text-textSecondary`}>{u.email}</td>
                            <td className={cell}><StatusBadges user={u} /></td>
                            <td className={`${cell} text-textMuted`}>{formatDate(u.createdAt)}</td>
                            <td className={`${cell} text-textMuted`}>{formatDate(u.lastLoggedIn)}</td>
                        </tr>
                    ))}
                </Table>
            )}
            {data && data.total > 0 && (
                <div className="mt-3 flex items-center justify-between text-sm text-textMuted">
                    <span>{loading ? "Loading…" : `${formatNumber(from)}–${formatNumber(to)} of ${formatNumber(data.total)}`}</span>
                    <div className="flex gap-2">
                        <Button variant="secondary" disabled={page <= 1 || loading} onClick={() => goToPage(page - 1)}>Previous</Button>
                        <Button variant="secondary" disabled={page >= lastPage || loading} onClick={() => goToPage(page + 1)}>Next</Button>
                    </div>
                </div>
            )}
        </Card>
    );
}
