import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { NAV_LINKS, SITE } from "../site";

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

export function Layout() {
    return (
        <div className="flex min-h-screen flex-col">
            <ScrollToTop />
            <header className="border-b border-border">
                <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
                    <Link to="/" className="flex items-center gap-2.5">
                        <img src="/icon.png" alt="" width={32} height={32} className="pixelated rounded-md" />
                        <span className="font-mono text-lg font-bold text-textPrimary">{SITE.name}</span>
                    </Link>
                    <Link to="/support" className="font-mono text-sm text-textSecondary hover:text-textPrimary">
                        Support
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-12">
                <Outlet />
            </main>

            <footer className="border-t border-border">
                <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <nav className="flex flex-wrap gap-x-4 gap-y-2">
                        {NAV_LINKS.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                className={({ isActive }) =>
                                    `font-mono text-sm ${isActive ? "text-primary" : "text-textSecondary hover:text-textPrimary"}`
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>
                    <p className="text-sm text-textMuted">© {new Date().getFullYear()} {SITE.name}</p>
                </div>
            </footer>
        </div>
    );
}
