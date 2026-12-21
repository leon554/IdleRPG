import { Link } from "react-router";
import { Card } from "../components/Card";
import { PageMeta } from "../components/PageMeta";
import { SITE } from "../site";

const FAQ = [
    {
        q: "I didn't get my verification code",
        a: "Check your spam or junk folder and search for \"Idlesmith\". Codes can take a minute to arrive. You can ask for a new code after 60 seconds, and each code works for 10 minutes.",
    },
    {
        q: "I forgot my password",
        a: "On the login screen, tap \"Reset it\", enter your email and use the code we send you to choose a new password.",
    },
    {
        q: "My task stopped while I was away",
        a: "Tasks run for up to 48 hours while you're away, then stop. Open the game to claim what they made and start the next one.",
    },
    {
        q: "How do I delete my account?",
        a: null,
    },
    {
        q: "I think I was banned by mistake",
        a: `Email ${SITE.supportEmail} from your account's email address and explain what happened. We'll review it.`,
    },
];

const REPORTS = [
    { title: "Report a bug", body: "What you did, what happened, and what you expected. A screenshot helps." },
    { title: "Report a player", body: "Their username, what they did, and when." },
    { title: "Account help", body: "Email us from your account's email address so we can confirm it's you." },
];

export function Support() {
    return (
        <div>
            <PageMeta title="Support" path="/support" description="Get help with Idlesmith: contact support, report bugs or players, and answers to common questions." />
            <h1 className="font-mono text-2xl font-bold text-textPrimary sm:text-3xl">Support</h1>
            <p className="mt-4 leading-relaxed text-textSecondary">Need help? Email us and we'll get back to you, usually within a few days.</p>

            <Card className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-textMuted">Email</p>
                    <p className="font-mono text-lg font-bold text-textPrimary">{SITE.supportEmail}</p>
                </div>
                <a
                    href={`mailto:${SITE.supportEmail}`}
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 font-mono text-sm font-bold text-onPrimary transition-colors hover:bg-primary/80"
                >
                    Send an email
                </a>
            </Card>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {REPORTS.map((report) => (
                    <Card key={report.title}>
                        <h2 className="font-mono text-base font-bold text-textPrimary">{report.title}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-textSecondary">{report.body}</p>
                    </Card>
                ))}
            </div>

            <h2 className="mt-10 font-mono text-xl font-bold text-textPrimary">Common questions</h2>
            <div className="mt-4 flex flex-col gap-3">
                {FAQ.map((item) => (
                    <details key={item.q} className="group rounded-md border border-border bg-surface open:bg-surfaceRaised">
                        <summary className="cursor-pointer list-none px-5 py-4 font-mono text-sm font-bold text-textPrimary marker:hidden">
                            <span className="mr-2 inline-block text-textMuted transition-transform group-open:rotate-90">›</span>
                            {item.q}
                        </summary>
                        <p className="px-5 pb-4 leading-relaxed text-textSecondary">
                            {item.a ?? (
                                <>
                                    In the app go to Settings → Delete account, or see the{" "}
                                    <Link to="/delete-account" className="text-primary underline underline-offset-2">Delete account</Link> page for other ways.
                                </>
                            )}
                        </p>
                    </details>
                ))}
            </div>

            <p className="mt-8 text-sm text-textMuted">
                Please read the <Link to="/rules" className="text-primary underline underline-offset-2">Game rules</Link> before reporting a player.
            </p>
        </div>
    );
}
