import { Link } from "react-router";

export function BackLink({ to, label }: { to: string; label: string }) {
    return (
        <Link to={to} className="text-sm text-primary hover:underline">
            ← {label}
        </Link>
    );
}
