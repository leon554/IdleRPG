import { Link } from "react-router";
import { LegalPage } from "../components/LegalPage";
import { SITE } from "../site";

export function Terms() {
    const email = <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>;

    return (
        <LegalPage
            title="Terms of service"
            path="/terms"
            description="The terms for playing Idlesmith: who can play, your account, virtual items, and your rights."
            intro={<p>These terms are an agreement between you and the operator of {SITE.name}. Please read them before you play.</p>}
        >
            <h2>1. Who we are</h2>
            <p>
                {SITE.name} is run by {SITE.operator} ("we", "us"). You can contact us at {email}.
            </p>

            <h2>2. Agreeing to these terms</h2>
            <p>
                By creating an account or playing {SITE.name}, you agree to these terms, the <Link to="/rules">Game rules</Link> and our{" "}
                <Link to="/privacy">Privacy policy</Link>. If you don't agree, please don't use the game.
            </p>

            <h2>3. Who can play</h2>
            <ul>
                <li>You must be at least {SITE.minimumAge} years old.</li>
                <li>If you're under 18, you need permission from a parent or guardian, and they should read these terms with you.</li>
                <li>You can't play if we've previously banned you permanently.</li>
            </ul>

            <h2>4. Your account</h2>
            <ul>
                <li>Give a real email address that you can access. We use it for verification codes, password resets and important messages.</li>
                <li>Keep your password private. You're responsible for what happens on your account.</li>
                <li>Tell us at {email} if you think someone else has accessed your account.</li>
                <li>Accounts are personal. You can't sell, share or transfer yours.</li>
            </ul>

            <h2>5. Game rules</h2>
            <p>
                The <Link to="/rules">Game rules</Link> are part of these terms. They cover multiple accounts, real-money trading, bots, bugs, the
                market and usernames, and explain what we may do if they're broken.
            </p>
            <p>
                There is zero tolerance for offensive content and abusive players. This includes offensive, hateful, sexual or threatening usernames,
                and using the market or private offers to harass other players. You can report a player on our <Link to="/support">Support</Link> page
                or at {email}. We review reports within 24 hours, remove the offending content, and ban the account responsible.
            </p>

            <h2>6. Gold and items</h2>
            <ul>
                <li>Gold, items, equipment, XP and other in-game content ("virtual items") only exist inside the game.</li>
                <li>
                    You don't own virtual items. We give you a personal, non-transferable licence to use them in {SITE.name} while your account is
                    active.
                </li>
                <li>Virtual items have no real-world value and can't be exchanged for money or anything outside the game.</li>
                <li>We may change, rebalance or remove virtual items, for example to fix the economy or undo the effects of a bug.</li>
            </ul>

            <h2>7. Price</h2>
            <p>
                {SITE.name} is currently free to play, with no in-app purchases and no ads. If that changes, we'll update these terms before anything
                is offered for sale.
            </p>

            <h2>8. Changes to the game</h2>
            <p>
                We regularly update the game. Updates can change how skills, items, the market and other features work. In exceptional cases, such
                as a serious bug or exploit, we may reset parts of the game or some players' progress.
            </p>

            <h2>9. Availability</h2>
            <p>
                We try to keep {SITE.name} running, but it may sometimes be unavailable, for example during maintenance or outages, and idle tasks may
                not progress while it's down. If we decide to shut the game down permanently, we'll give at least 30 days' notice in the game or by
                email.
            </p>

            <h2>10. Your rights under Australian Consumer Law</h2>
            <p>
                Nothing in these terms excludes, restricts or changes any rights you have under the Australian Consumer Law or other laws that can't
                be excluded.
            </p>

            <h2>11. Limits on our responsibility</h2>
            <p>
                Apart from the rights in section 10, the game is provided "as is". As far as the law allows, we aren't responsible for indirect
                losses or for the loss of virtual items, and our total responsibility to you is limited to resupplying the service.
            </p>

            <h2>12. Ending your account</h2>
            <ul>
                <li>
                    You can delete your account at any time in the app (Settings → Delete account) or by following the steps on the{" "}
                    <Link to="/delete-account">Delete account</Link> page.
                </li>
                <li>
                    We may suspend or close your account if you break these terms or the <Link to="/rules">Game rules</Link>, or if we have to by law.
                    The app shows the reason, and you can appeal at {email}.
                </li>
                <li>When an account is deleted, its gold and items are permanently lost.</li>
            </ul>

            <h2>13. Changes to these terms</h2>
            <p>
                We may update these terms. If a change is significant, we'll tell you in the game or by email before it applies. The effective date
                at the top shows when they last changed. If you keep playing after a change, you accept the new terms.
            </p>

            <h2>14. Governing law</h2>
            <p>
                These terms are governed by the laws of {SITE.governingState}, Australia, and the courts there have jurisdiction.
            </p>

            <h2>15. Contact</h2>
            <p>Questions about these terms: {email}.</p>
        </LegalPage>
    );
}
