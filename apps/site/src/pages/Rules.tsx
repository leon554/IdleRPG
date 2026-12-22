import { Link } from "react-router";
import { LegalPage } from "../components/LegalPage";
import { SITE } from "../site";

type Rule = { title: string; body: string; examples: string[] };

const RULES: Rule[] = [
    {
        title: "One account per person",
        body: "Each person may have one Idlesmith account, and only you may play on it.",
        examples: [
            "Creating extra accounts (alts), for example to collect starting gold or quest rewards",
            "Playing on someone else's account, or letting someone play on yours",
        ],
    },
    {
        title: "No real-money trading",
        body: "Gold and items stay inside the game. They can't be bought, sold or traded for real money or anything outside the game.",
        examples: [
            "Buying or selling gold or items for money, gift cards, crypto or items in other games",
            "Buying, selling, giving away or sharing accounts",
            "Advertising any of the above",
        ],
    },
    {
        title: "No bots or cheating tools",
        body: "Play through the official Idlesmith app only.",
        examples: [
            "Bots, scripts, macros or auto-clickers",
            "Modified or unofficial versions of the app",
            "Sending requests to the game's servers directly instead of through the app",
        ],
    },
    {
        title: "Report bugs, don't use them",
        body: `If you find a bug that gives you an advantage, such as duplicating gold or items, email ${SITE.supportEmail} instead of using it.`,
        examples: [
            "Repeating a bug to gain gold, items or XP",
            "Telling other players how to use a bug",
        ],
    },
    {
        title: "Fair market play",
        body: "The market works because every trade is between two independent players.",
        examples: [
            "Moving gold or items between accounts you control, including through the market or the lottery",
            "Arranging trades at fake prices to move value to another player",
        ],
    },
    {
        title: "Be decent",
        body: "Your username and profile are visible to other players. Usernames are checked automatically when you sign up, and we may change or remove ones that break this rule.",
        examples: [
            "Offensive, hateful, sexual or threatening usernames",
            "Pretending to be another player, a moderator or the Idlesmith team",
        ],
    },
];

export function Rules() {
    return (
        <LegalPage
            title="Game rules"
            path="/rules"
            description="The rules every Idlesmith player agrees to: one account per person, no real-money trading, no bots, and report bugs instead of using them."
            intro={
                <p>
                    These rules keep the game and its player-run market fair. They're part of the{" "}
                    <Link to="/terms" className="text-primary underline underline-offset-2">Terms of service</Link>, so by playing you agree to them.
                </p>
            }
        >
            <ol>
                {RULES.map((rule) => (
                    <li key={rule.title}>
                        <h2 className="!mt-4">{rule.title}</h2>
                        <p>{rule.body}</p>
                        <p className="!mb-1 font-mono text-sm !text-danger">Not allowed</p>
                        <ul>
                            {rule.examples.map((example) => <li key={example}>{example}</li>)}
                        </ul>
                    </li>
                ))}
            </ol>

            <h2>What happens if you break the rules</h2>
            <p>Depending on how serious and how repeated it is, we may:</p>
            <table>
                <thead>
                    <tr><th>Action</th><th>Typical reason</th></tr>
                </thead>
                <tbody>
                    <tr><td><strong>Warning</strong></td><td>A first, minor rule break, such as an inappropriate username (which we may also change)</td></tr>
                    <tr><td><strong>Removing gold or items</strong></td><td>Anything gained by breaking the rules, including from bugs, alt accounts or arranged trades</td></tr>
                    <tr><td><strong>Temporary ban</strong></td><td>Repeated or more serious rule breaks</td></tr>
                    <tr><td><strong>Permanent ban</strong></td><td>Real-money trading, bots, deliberately using serious bugs, or continuing after a temporary ban</td></tr>
                </tbody>
            </table>
            <p>When an account is banned, the app shows the reason and, for a temporary ban, when it ends.</p>

            <h2>Appeals</h2>
            <p>
                If you think a decision was wrong, email <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> from the email address on your
                account and explain why. We'll review it and reply.
            </p>
        </LegalPage>
    );
}
