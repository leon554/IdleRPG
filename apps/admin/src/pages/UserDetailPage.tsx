import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { BAN_DURATION_HOURS, type AdminUserDetail, type BanDurationHours } from "@idlerpg/shared";
import { errorMessage, post, request } from "../lib/api";
import { BAN_DURATION_LABELS, formatDate, formatNumber } from "../lib/format";
import { Badge, Button, Card, Empty, ErrorText, Table, cell, inputClass } from "../components/ui";
import { StatusBadges } from "./UsersPage";

export function UserDetailPage() {
    const { userId = "" } = useParams();
    const [detail, setDetail] = useState<AdminUserDetail | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(() => {
        setError(null);
        request<AdminUserDetail>(`/admin/users/detail?${new URLSearchParams({ userId })}`)
            .then(setDetail)
            .catch((err) => setError(errorMessage(err)));
    }, [userId]);

    useEffect(load, [load]);

    if (error && !detail) return <Card><ErrorText>{error}</ErrorText><BackLink /></Card>;
    if (!detail) return <Card><p className="text-sm text-textMuted">Loading…</p></Card>;

    const { user } = detail;

    return (
        <div className="flex flex-col gap-4">
            <BackLink />
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold">{user.userName}</h1>
                <StatusBadges user={user} />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card title="Profile">
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                        <Field label="Email" value={user.email} />
                        <Field label="Role" value={user.role} />
                        <Field label="Verified" value={formatDate(user.emailVerifiedAt)} />
                        <Field label="Created" value={formatDate(user.createdAt)} />
                        <Field label="Last login" value={formatDate(user.lastLoggedIn)} />
                        <Field label="Total XP" value={formatNumber(user.totalXp)} />
                        <Field label="User ID" value={<span className="font-mono text-xs">{user.id}</span>} />
                    </dl>
                </Card>
                <Card title="Gold">
                    <p className="text-3xl font-bold text-warning">{detail.gold === null ? "—" : formatNumber(detail.gold)}</p>
                    <p className="mt-1 text-sm text-textMuted">
                        Inventory space: {detail.maxSpace === null ? "no inventory" : formatNumber(detail.maxSpace)}
                    </p>
                </Card>
                <BanCard detail={detail} onChange={setDetail} />
            </div>

            <Card title={`Gold ledger (last ${detail.ledger.length})`}>
                {detail.ledger.length === 0 ? <Empty>No ledger entries.</Empty> : (
                    <Table head={["Time", "Type", "Amount", "Balance after", "Reference"]}>
                        {detail.ledger.map((l) => (
                            <tr key={l.id}>
                                <td className={`${cell} text-textMuted`}>{formatDate(l.createdAt)}</td>
                                <td className={cell}>{l.type}</td>
                                <td className={`${cell} ${l.amount > 0 ? "text-success" : "text-danger"}`}>{l.amount > 0 ? "+" : ""}{formatNumber(l.amount)}</td>
                                <td className={cell}>{formatNumber(l.balanceAfter)}</td>
                                <td className={`${cell} font-mono text-xs text-textMuted`}>{l.refId ?? "—"}</td>
                            </tr>
                        ))}
                    </Table>
                )}
            </Card>

            <div className="grid gap-4 xl:grid-cols-2">
                <Card title={`Active listings (${detail.listings.length})`}>
                    {detail.listings.length === 0 ? <Empty>No active listings.</Empty> : (
                        <Table head={["Side", "Item", "Remaining", "Unit price", "Expires"]}>
                            {detail.listings.map((l) => (
                                <tr key={l.id}>
                                    <td className={cell}><Badge tone={l.orderType === "sell" ? "success" : "primary"}>{l.orderType}</Badge></td>
                                    <td className={cell}>{l.item.rarityName} {l.item.name}</td>
                                    <td className={cell}>{formatNumber(l.quantity)} / {formatNumber(l.originalQuantity)}</td>
                                    <td className={cell}>{formatNumber(l.unitPrice)}</td>
                                    <td className={`${cell} text-textMuted`}>{formatDate(l.expiresAt)}</td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </Card>
                <Card title={`Recent trades (${detail.trades.length})`}>
                    {detail.trades.length === 0 ? <Empty>No trades.</Empty> : (
                        <Table head={["Time", "Side", "Item", "Qty", "Unit price", "With"]}>
                            {detail.trades.map((t) => (
                                <tr key={t.id}>
                                    <td className={`${cell} text-textMuted`}>{formatDate(t.tradedAt)}</td>
                                    <td className={cell}><Badge tone={t.side === "seller" ? "success" : "primary"}>{t.side === "seller" ? "sold" : "bought"}</Badge></td>
                                    <td className={cell}>{t.item.rarityName} {t.item.name}</td>
                                    <td className={cell}>{formatNumber(t.quantity)}</td>
                                    <td className={cell}>{formatNumber(t.unitPrice)}</td>
                                    <td className={`${cell} text-textSecondary`}>{t.counterpartyName ?? "Deleted player"}</td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </Card>
            </div>

            <Card title={`Inventory (${detail.inventory.length} stacks)`}>
                {detail.inventory.length === 0 ? <Empty>Inventory is empty.</Empty> : (
                    <Table head={["Item", "Type", "Rarity", "Quantity"]}>
                        {detail.inventory.map((i) => (
                            <tr key={`${i.item.kind}:${i.item.id}:${i.item.rarityId}`}>
                                <td className={cell}>{i.item.name}</td>
                                <td className={`${cell} text-textMuted`}>{i.item.kind}</td>
                                <td className={cell}>{i.item.rarityName}</td>
                                <td className={cell}>{formatNumber(i.quantity)}</td>
                            </tr>
                        ))}
                    </Table>
                )}
            </Card>
        </div>
    );
}

function BackLink() {
    return <Link to="/" className="text-sm text-primary hover:underline">← All players</Link>;
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <>
            <dt className="text-textMuted">{label}</dt>
            <dd className="break-all text-textPrimary">{value}</dd>
        </>
    );
}

function BanCard({ detail, onChange }: { detail: AdminUserDetail; onChange: (detail: AdminUserDetail) => void }) {
    const [reason, setReason] = useState("");
    const [duration, setDuration] = useState<BanDurationHours | "permanent">(24);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { user, ban } = detail;

    const run = async (action: () => Promise<AdminUserDetail>) => {
        setBusy(true);
        setError(null);
        try {
            onChange(await action());
            setReason("");
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const submitBan = (e: FormEvent) => {
        e.preventDefault();
        const length = duration === "permanent" ? "permanently" : `for ${BAN_DURATION_LABELS[duration]}`;
        if (!window.confirm(`Ban ${user.userName} ${length}?`)) return;
        run(() => post<AdminUserDetail>("/admin/users/ban", { userId: user.id, reason: reason.trim(), durationHours: duration === "permanent" ? null : duration }));
    };

    const unban = () => {
        if (!window.confirm(`Lift ${user.userName}'s ban?`)) return;
        run(() => post<AdminUserDetail>("/admin/users/unban", { userId: user.id }));
    };

    if (user.role === "admin") {
        return <Card title="Ban"><p className="text-sm text-textMuted">Admins can't be banned.</p></Card>;
    }

    return (
        <Card title="Ban">
            {ban && (
                <div className="mb-3 flex flex-col gap-1 rounded border border-border bg-background p-3 text-sm">
                    <span className={ban.active ? "font-semibold text-danger" : "font-semibold text-textMuted"}>
                        {ban.active ? (ban.bannedUntil ? "Banned" : "Banned permanently") : "Ban expired"}
                    </span>
                    <span className="text-textSecondary">Reason: {ban.banReason ?? "—"}</span>
                    <span className="text-textMuted">Since {formatDate(ban.bannedAt)}</span>
                    {ban.bannedUntil && <span className="text-textMuted">Until {formatDate(ban.bannedUntil)}</span>}
                    <Button variant="secondary" className="mt-2 self-start" disabled={busy} onClick={unban}>
                        {ban.active ? "Lift ban" : "Clear ban record"}
                    </Button>
                </div>
            )}
            {!ban?.active && (
                <form onSubmit={submitBan} className="flex flex-col gap-2">
                    <textarea
                        className={`${inputClass} min-h-20`}
                        placeholder="Reason (shown to the player)"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        minLength={3}
                        maxLength={500}
                        required
                    />
                    <div className="flex gap-2">
                        <select
                            className={inputClass}
                            value={duration}
                            onChange={(e) => setDuration(e.target.value === "permanent" ? "permanent" : (Number(e.target.value) as BanDurationHours))}
                        >
                            {BAN_DURATION_HOURS.map((h) => <option key={h} value={h}>{BAN_DURATION_LABELS[h]}</option>)}
                            <option value="permanent">Permanent</option>
                        </select>
                        <Button type="submit" variant="danger" disabled={busy || reason.trim().length < 3}>Ban</Button>
                    </div>
                </form>
            )}
            {error && <div className="mt-2"><ErrorText>{error}</ErrorText></div>}
        </Card>
    );
}
