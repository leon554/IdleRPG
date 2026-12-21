import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";

const NAV_ITEMS = [
    { to: "/", label: "Players", end: true },
    { to: "/economy", label: "Economy", end: false },
    { to: "/effects", label: "Effects", end: false },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? "font-semibold text-textPrimary" : "text-textMuted hover:text-textSecondary";

export function AppHeader() {
    const { user, logOut } = useAuth();

    return (
        <header className="border-b border-border bg-surface">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
                <div className="flex items-center gap-6">
                    <Link to="/" className="font-bold">
                        Idlesmith Admin
                    </Link>
                    <nav className="flex gap-4 text-sm">
                        {NAV_ITEMS.map((item) => (
                            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
                <div className="flex items-center gap-3 text-sm text-textSecondary">
                    <span>{user?.userName}</span>
                    <Button variant="secondary" onClick={logOut}>
                        Log out
                    </Button>
                </div>
            </div>
        </header>
    );
}
