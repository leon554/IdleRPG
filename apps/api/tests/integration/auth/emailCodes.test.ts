import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "../../../src/db/index.js";
import { emailVerification, users } from "../../../src/db/schema.js";
import type { EmailMessage } from "../../../src/email/email.js";
import {
    authenticate,
    logIn,
    resetPassword,
    sendForgotPasswordEmailCode,
    sendNewEmailVerificationCode,
    signUp,
    verifyEmailCode,
} from "../../../src/modules/auth/auth.service.js";

const { sendEmail } = vi.hoisted(() => ({ sendEmail: vi.fn<(message: EmailMessage) => Promise<"sent">>() }));

vi.mock("../../../src/email/email.js", async (importOriginal) => ({
    ...(await importOriginal<typeof import("../../../src/email/email.js")>()),
    sendEmail,
}));

let signUps = 0;

const newPlayer = () => {
    signUps++;
    const name = `mailer${signUps}_${Math.random().toString(36).slice(2, 8)}`;
    return { userName: name, email: `${name}@example.test`, password: "correct horse battery", profileString: "2bcd4a" };
};

const codeFrom = (message: EmailMessage) => {
    const match = /Your code: (\d+)/.exec(message.text);
    if (!match) throw new Error(`No code in email: ${message.text}`);
    return match[1];
};

const lastEmail = () => {
    const call = sendEmail.mock.lastCall;
    if (!call) throw new Error("No email was sent");
    return call[0];
};

const signUpAndAuthenticate = async () => {
    const player = newPlayer();
    const { token } = await signUp(player);
    const { user } = await authenticate(token);
    return { player, user };
};

const storedCodes = (userId: string) => db.select().from(emailVerification).where(eq(emailVerification.userId, userId));

describe("email codes", () => {
    beforeEach(() => {
        sendEmail.mockReset();
        sendEmail.mockResolvedValue("sent");
    });

    it("emails a verification code on sign-up that verifies the account", async () => {
        const { player, user } = await signUpAndAuthenticate();

        expect(sendEmail).toHaveBeenCalledOnce();
        const email = lastEmail();
        expect(email.to).toBe(player.email);
        expect(email.subject).toContain("verification code");

        await expect(verifyEmailCode(user, codeFrom(email))).resolves.toEqual({ verified: true });
        const [row] = await db.select({ emailVerifiedAt: users.emailVerifiedAt }).from(users).where(eq(users.id, user.id));
        expect(row.emailVerifiedAt).toBeInstanceOf(Date);
    });

    it("still signs the player up when the verification email fails", async () => {
        sendEmail.mockRejectedValue(new Error("provider down"));

        const { user } = await signUpAndAuthenticate();

        expect(user.emailVerifiedAt).toBeNull();
        expect(await storedCodes(user.id)).toHaveLength(1);
    });

    it("returns email_unavailable and allows an immediate retry when resending fails", async () => {
        sendEmail.mockRejectedValueOnce(new Error("provider down at sign-up"));
        const { user } = await signUpAndAuthenticate();
        await db.update(emailVerification).set({ createdAt: new Date(Date.now() - 120_000) }).where(eq(emailVerification.userId, user.id));

        sendEmail.mockRejectedValueOnce(new Error("provider still down"));
        await expect(sendNewEmailVerificationCode(user)).rejects.toMatchObject({ status: 503, code: "email_unavailable" });
        expect(await storedCodes(user.id)).toHaveLength(0);

        await expect(sendNewEmailVerificationCode(user)).resolves.toMatchObject({ sent: true });
        await expect(verifyEmailCode(user, codeFrom(lastEmail()))).resolves.toEqual({ verified: true });
    });

    it("emails a password reset code that resets the password", async () => {
        const { player } = await signUpAndAuthenticate();
        sendEmail.mockClear();

        expect(sendForgotPasswordEmailCode(player.email)).toMatchObject({ sent: true });
        await vi.waitFor(() => expect(sendEmail).toHaveBeenCalledOnce());

        const email = lastEmail();
        expect(email.to).toBe(player.email);
        expect(email.subject).toContain("password reset code");

        await resetPassword(player.email, codeFrom(email), "a brand new password");
        await expect(logIn(player.email, "a brand new password")).resolves.toHaveProperty("token");
    });

    it("does not email anyone for an unknown address", async () => {
        sendForgotPasswordEmailCode("nobody@example.test");
        await new Promise((resolve) => setTimeout(resolve, 200));

        expect(sendEmail).not.toHaveBeenCalled();
    });
});
