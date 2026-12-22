import { LegalPage } from "../components/LegalPage";
import { SITE } from "../site";

export function DeleteAccount() {
    const email = <a href={`mailto:${SITE.supportEmail}?subject=Delete%20my%20Idlesmith%20account`}>{SITE.supportEmail}</a>;

    return (
        <LegalPage
            title="Delete your account"
            path="/delete-account"
            showEffectiveDate={false}
            description="How to delete your Idlesmith account and data, in the app or by email, and what is deleted."
            intro={<p>You can delete your {SITE.name} account and its data at any time. Deletion is permanent and can't be undone.</p>}
        >
            <h2>In the app</h2>
            <ol>
                <li>Open {SITE.name} and log in.</li>
                <li>Go to the <strong>Settings</strong> tab.</li>
                <li>Tap <strong>Delete account</strong>.</li>
                <li>Enter your password and tap <strong>Delete forever</strong>.</li>
            </ol>
            <p>Your account is deleted straight away.</p>

            <h2>Without the app</h2>
            <p>
                If you've uninstalled the game or can't log in, email {email} <strong>from the email address on your account</strong> and ask us to
                delete it. We'll confirm and delete it within 30 days, usually much sooner.
            </p>

            <h2>What's deleted</h2>
            <ul>
                <li>Your account: email address, username, avatar and password</li>
                <li>Your progress: skills, XP, quests and leaderboard position</li>
                <li>Your inventory, gold, equipment and active tasks</li>
                <li>Your open market orders and lottery tickets</li>
                <li>Your login sessions, notifications and push notification tokens</li>
            </ul>

            <h2>What's kept</h2>
            <p>
                Records of completed market trades and gold transactions are kept because they're part of the game's economy history, for example
                price charts. They're no longer linked to you or your account. Server logs are removed within 30 days, and copies in our encrypted
                backups are deleted automatically within 30 days.
            </p>
        </LegalPage>
    );
}
