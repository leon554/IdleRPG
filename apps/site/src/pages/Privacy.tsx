import { Link } from "react-router";
import { LegalPage } from "../components/LegalPage";
import { SITE } from "../site";

const COLLECTED = [
    { what: "Email address", why: "Logging in, verification and password reset codes, and replying to support requests" },
    { what: "Username and avatar", why: "Showing you to other players in the game and on the leaderboard" },
    { what: "Password", why: "Logging in. We only store a one-way hash, so nobody, including us, can read your password" },
    {
        what: "Game data: skills, XP, inventory, gold, equipment, tasks, quests, market orders and trades, lottery tickets",
        why: "Running the game and its player market",
    },
    { what: "Login sessions", why: "Keeping you logged in. Session tokens are stored as hashes" },
    { what: "Push notification token", why: "Sending game notifications you've allowed, such as finished tasks or filled market orders" },
    { what: "IP address and server logs", why: "Security, preventing abuse and cheating, limiting repeated requests, and fixing problems" },
];

const PROVIDERS = [
    { name: "Amazon Web Services", role: "Hosting the game servers, database, backups and server logs", location: SITE.hostingRegion },
    { name: "Cloudflare", role: "Securely connecting the app to our servers, running this website and DNS, and forwarding support email", location: "Global network" },
    { name: "Resend", role: "Sending verification and password reset emails", location: "United States" },
    { name: "Expo", role: "Delivering push notifications to Apple and Google", location: "United States" },
    { name: "Google (Gmail)", role: "Receiving and storing support emails you send us", location: "United States" },
];

export function Privacy() {
    const email = <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>;

    return (
        <LegalPage
            title="Privacy policy"
            path="/privacy"
            description="What personal information Idlesmith collects, why, who handles it, and how to access or delete it."
            intro={
                <p>
                    {SITE.name} is run by {SITE.operator}. This policy explains how we handle your personal
                    information under the Australian Privacy Act 1988 and the Australian Privacy Principles.
                </p>
            }
        >
            <h2>The short version</h2>
            <ul>
                <li>We collect only what the game needs to work.</li>
                <li>No ads, no tracking or analytics tools, and we never sell your information.</li>
                <li>You can delete your account and its data at any time.</li>
            </ul>

            <h2>What we collect and why</h2>
            <table>
                <thead>
                    <tr><th>Information</th><th>Why we use it</th></tr>
                </thead>
                <tbody>
                    {COLLECTED.map((row) => (
                        <tr key={row.what}><td>{row.what}</td><td>{row.why}</td></tr>
                    ))}
                </tbody>
            </table>
            <p>We collect this information directly from you when you sign up and play, and from your device when the app talks to our servers.</p>

            <h2>Who handles it for us</h2>
            <p>We use a few service providers to run the game. They may only use your information to provide their service to us.</p>
            <table>
                <thead>
                    <tr><th>Provider</th><th>What they do</th><th>Where</th></tr>
                </thead>
                <tbody>
                    {PROVIDERS.map((row) => (
                        <tr key={row.name}><td>{row.name}</td><td>{row.role}</td><td>{row.location}</td></tr>
                    ))}
                </tbody>
            </table>
            <p>
                Your account and game data, our backups and our server logs are stored in {SITE.hostingRegion}. Some providers process
                information outside Australia, mainly in the United States: your email address when we send you a code, your push notification
                token when we send a notification, and any emails you send to support. We choose providers with strong security and privacy
                commitments.
            </p>

            <h2>What other players can see</h2>
            <p>
                Other players can see your username, avatar, total XP and leaderboard position. Your username is also shown on your market orders
                and trades, and if you win the lottery. Your email address is never shown to other players.
            </p>

            <h2>What we don't do</h2>
            <ul>
                <li>We don't show ads or use advertising or analytics tools.</li>
                <li>We don't sell, rent or share your information for marketing.</li>
                <li>We don't send marketing emails. Emails are only for your account, such as codes and important notices.</li>
            </ul>

            <h2>How long we keep it</h2>
            <ul>
                <li>Account and game data: until you delete your account.</li>
                <li>Server logs, which include IP addresses: up to 30 days.</li>
                <li>
                    Backups: we keep encrypted copies of the database for up to 30 days, and copies of the whole server for up to 7 days, so we can
                    recover from problems. If you delete your account, your information can stay in these backups until they're automatically
                    deleted. We only use backups to restore the game, not to bring back deleted accounts.
                </li>
                <li>Support emails: as long as needed to help you, and deleted on request.</li>
                <li>Verification and password reset codes: they expire after 10 minutes and are removed when used.</li>
                <li>
                    After you delete your account, records of completed market trades and gold transactions stay, because they're part of the game's
                    economy history. They're no longer linked to you or your account.
                </li>
            </ul>

            <h2>Keeping it safe</h2>
            <p>
                Passwords, session tokens and email codes are stored as hashes, connections use HTTPS, the database, backups and secrets are
                encrypted at rest, our servers accept no direct connections from the internet, and access to them is restricted to us. No system is perfectly secure, so if a data breach is likely to cause you serious harm, we'll tell you and the Office of
                the Australian Information Commissioner (OAIC) as the law requires.
            </p>

            <h2>Children</h2>
            <p>
                You must be at least {SITE.minimumAge} to play. If we learn that an account belongs to someone under {SITE.minimumAge}, we'll delete
                it and its information.
            </p>

            <h2>Your choices and rights</h2>
            <ul>
                <li><strong>Access or correct</strong> your information: email {email}.</li>
                <li><strong>Delete</strong> your account and data: see <Link to="/delete-account">Delete account</Link>.</li>
                <li><strong>Push notifications</strong>: turn them off at any time in your phone's settings.</li>
            </ul>
            <p>We'll reply within 30 days. We may ask you to confirm you own the account first, usually by emailing from its address.</p>

            <h2>Complaints</h2>
            <p>
                If you have a privacy concern, email {email} and we'll respond within 30 days. If you're not satisfied, you can complain to the Office
                of the Australian Information Commissioner at <a href="https://www.oaic.gov.au">oaic.gov.au</a>.
            </p>

            <h2>Changes to this policy</h2>
            <p>
                If we change how we handle your information, we'll update this page and change the effective date. For significant changes, we'll
                also tell you in the game or by email.
            </p>

            <h2>Contact</h2>
            <p>{SITE.name}, {email}</p>
        </LegalPage>
    );
}
