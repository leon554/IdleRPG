import { AVATAR_CHANGE_PRICE, type AuthUser, type UpdateProfileStringResult } from "@idlerpg/shared";
import { withTransaction } from "../../db/transaction.js";
import { isUniqueViolation } from "../../db/helpers.js";
import { badRequest, conflict, forbidden, HttpError, notFound, serviceUnavailable, tooManyRequests, unauthorized } from "../../http/errors.js";
import { Util } from "../../util/generalUtil/util.js";
import { AUTH, EmailVerificationPurpose } from "../../constants.js";
import {
    emailCodesMatch, generateEmailCode, generateSessionToken, hashEmailCode,
    hashPassword, hashSessionToken, verifyPassword,
} from "./auth.crypto.js";
import * as authRepo from "./auth.repository.js";
import * as inventoryService from "../inventory/inventory.service.js";
import type { Purpose } from "./auth.types.js";
import { env } from "../../env.js";
import { getLogger } from "../../logging/requestContext.js";
import { sendEmail } from "../../email/email.js";
import { emailCodeMessage } from "./auth.emails.js";
import { isInappropriateUserName } from "./auth.usernameFilter.js";

const PURPOSE = EmailVerificationPurpose.EmailVerification;
const DUMMY_HASH = await hashPassword("timing-safety-placeholder");


function logDevEmailCode(purpose: Purpose, emailCode: string, userId: string) {
    if (env.isProduction) return;
    getLogger().debug({ purpose, userId, devCode: emailCode }, "email code issued");
}

async function deliverEmailCode(user: { id: string; email: string }, purpose: Purpose, emailCode: string) {
    logDevEmailCode(purpose, emailCode, user.id);
    await sendEmail(emailCodeMessage(user.email, purpose, emailCode));
}

export async function signUp(data: { userName: string; email: string; password: string; profileString: string }) {
    if (isInappropriateUserName(data.userName)) {
        throw badRequest("username_inappropriate", { message: "That username isn't appropriate. Please choose a different one." });
    }
    const passwordHash = await hashPassword(data.password);
    const sessionToken = generateSessionToken();
    const emailCode = generateEmailCode();
    let userId: string;

    try {
        userId = await withTransaction(async (tx) => {
            const user = await authRepo.insertUser({
                userName: data.userName,
                email: data.email,
                passwordHash,
                profileString: data.profileString,
            }, tx);

            await authRepo.insertSession({
                userId: user.id,
                sessionHash: hashSessionToken(sessionToken),
                expiresAt: new Date(Date.now() + AUTH.SESSION_EXPIRATION_MS),
            }, tx);

            await authRepo.insertEmailVerification({
                userId: user.id,
                purpose: PURPOSE,
                tokenHash: hashEmailCode(emailCode),
                expiresAt: new Date(Date.now() + AUTH.EMAIL_CODE_EXPIRATION_MS),
            }, tx);

            return user.id;
        });
    } catch (err) {
        if (isUniqueViolation(err, "users_email_unique")) throw conflict("email_taken");
        if (isUniqueViolation(err, "users_userName_unique")) throw conflict("username_taken");
        throw err;
    }

    try {
        await deliverEmailCode({ id: userId, email: data.email }, PURPOSE, emailCode);
    } catch (err) {
        getLogger().error({ err, userId, purpose: PURPOSE }, "verification email failed at sign-up");
    }

    return { token: sessionToken };
}

export async function verifyEmailCode(user: AuthUser, emailCode: string) {
    if (user.emailVerifiedAt) return { verified: true };

    const latestCode = await authRepo.findLatestEmailVerification(user.id, PURPOSE, new Date());
    if (!latestCode) throw notFound("code_expired");

    if (latestCode.attempts >= AUTH.MAX_EMAIL_CODE_ATTEMPTS) throw tooManyRequests("too_many_attempts");

    if (emailCodesMatch(emailCode, latestCode.tokenHash)) {
        await withTransaction(async (tx) => {
            await authRepo.markEmailVerified(user.id, tx);
            await authRepo.deleteEmailVerifications(user.id, PURPOSE, tx);
        });
        return { verified: true };
    }

    await authRepo.incrementEmailCodeAttempts(user.id, latestCode.id);
    throw notFound("wrong_code");
}

export function sendForgotPasswordEmailCode(email: string) {
    issuePasswordResetCode(email).catch((err) => getLogger().error({ err }, "password reset code failed"));
    return { sent: true, retryAfter: AUTH.EMAIL_CODE_RESEND_COOLDOWN_MS / 1000 };
}

async function issuePasswordResetCode(email: string) {
    const user = await authRepo.findUserByEmail(email);
    if (!user) return;

    try {
        await sendNewEmailCode(user, EmailVerificationPurpose.PasswordReset);
    } catch (err) {
        if (err instanceof HttpError && err.code === "resend_cooldown") return;
        throw err;
    }
}

export async function resetPassword(email: string, code: string, password: string) {
    const invalidCode = badRequest("invalid_or_expired_code");

    const user = await authRepo.findUserByEmail(email);
    if (!user) throw invalidCode;

    const attempt = await authRepo.claimEmailCodeAttempt(
        user.id, EmailVerificationPurpose.PasswordReset, new Date(), AUTH.MAX_EMAIL_CODE_ATTEMPTS,
    );
    if (!attempt || !emailCodesMatch(code, attempt.tokenHash)) throw invalidCode;

    const passwordHash = await hashPassword(password);

    await withTransaction(async (tx) => {
        const consumed = await authRepo.deleteEmailVerificationById(attempt.id, tx);
        if (!consumed) throw invalidCode;

        await authRepo.updatePasswordHash(user.id, passwordHash, tx);
        await authRepo.markEmailVerified(user.id, tx);
        await authRepo.deleteEmailVerifications(user.id, EmailVerificationPurpose.PasswordReset, tx);
        await authRepo.deleteAllSessions(user.id, tx);
    });
}

export async function logIn(email: string, password: string) {
    const user = await authRepo.findUserCredentialsByEmail(email);
    const passwordOk = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !passwordOk) throw unauthorized("invalid_credentials");

    const sessionToken = generateSessionToken();
    const now = new Date();

    await authRepo.insertSession({
        userId: user.id,
        sessionHash: hashSessionToken(sessionToken),
        expiresAt: new Date(now.getTime() + AUTH.SESSION_EXPIRATION_MS),
    });
    await authRepo.deleteExpiredSessions(user.id, now);

    return { token: sessionToken };
}

export async function getUser(userId: string) {
    const user = await authRepo.findUserById(userId);
    if (!user) throw unauthorized(); 

    await authRepo.updateLastLoggedIn(userId)
    return Util.removeObjectKey(user, "passwordHash");
}

export async function updateProfileString(userId: string, profileString: string): Promise<UpdateProfileStringResult> {
    return withTransaction(async (tx) => {
        const user = await authRepo.findUserById(userId, tx);
        if (!user) throw unauthorized();
        if (user.profileString === profileString) throw conflict("avatar_unchanged");

        const { remainingGold } = await inventoryService.takeGold(userId, AVATAR_CHANGE_PRICE, { type: "avatar-change" }, tx);
        await authRepo.updateProfileString(userId, profileString, tx);

        return { profileString, gold: remainingGold };
    });
}

export async function sendNewEmailVerificationCode(user: AuthUser){
    if (user.emailVerifiedAt) throw conflict("already_verified");
    const recipient = await authRepo.findUserEmailById(user.id);
    if (!recipient) throw unauthorized();
    return sendNewEmailCode(recipient, EmailVerificationPurpose.EmailVerification)
}

async function sendNewEmailCode(user: { id: string; email: string }, purpose: Purpose) {
    const now = Date.now();
    const latest = await authRepo.findLatestEmailVerification(user.id, purpose);

    if (latest) {
        const waitMs = latest.createdAt.getTime() + AUTH.EMAIL_CODE_RESEND_COOLDOWN_MS - now;
        if (waitMs > 0) {
            throw tooManyRequests("resend_cooldown", { retryAfter: Math.ceil(waitMs / 1000) });
        }
    }

    const emailCode = generateEmailCode();

    const verification = await withTransaction(async (tx) => {
        await authRepo.deleteEmailVerifications(user.id, purpose, tx);
        return authRepo.insertEmailVerification({
            userId: user.id,
            purpose,
            tokenHash: hashEmailCode(emailCode),
            expiresAt: new Date(now + AUTH.EMAIL_CODE_EXPIRATION_MS),
        }, tx);
    });

    try {
        await deliverEmailCode(user, purpose, emailCode);
    } catch (err) {
        getLogger().error({ err, userId: user.id, purpose }, "email code delivery failed");
        await authRepo.deleteEmailVerificationById(verification.id);
        throw serviceUnavailable("email_unavailable");
    }

    return { sent: true, retryAfter: AUTH.EMAIL_CODE_RESEND_COOLDOWN_MS / 1000 };
}

export async function logOut(userId: string, token: string) {
    await authRepo.deleteSession(userId, hashSessionToken(token));
    return { loggedOut: true };
}


export async function authenticate(token: string | undefined): Promise<{ user: AuthUser; sessionId: string }> {
    if (!token || token.length !== AUTH.SESSION_TOKEN_LENGTH) throw unauthorized();

    const now = new Date();
    const row = await authRepo.findActiveSessionWithUser(hashSessionToken(token), now);
    if (!row) throw unauthorized();

    if (row.expiresAt.getTime() - now.getTime() < AUTH.SESSION_EXPIRATION_MS - AUTH.SESSION_REFRESH_AFTER_MS) {
        await authRepo.extendSession(row.sessionId, new Date(now.getTime() + AUTH.SESSION_EXPIRATION_MS), now);
    }

    const { id, emailVerifiedAt, bannedAt, banReason, bannedUntil, role } = row;
    return { user: { id, emailVerifiedAt, bannedAt, banReason, bannedUntil, role }, sessionId: row.sessionId };
}

export async function deleteAccount(userId: string, password: string) {
    const passwordHash = await authRepo.findPasswordHashById(userId);
    const passwordOk = await verifyPassword(password, passwordHash ?? DUMMY_HASH);

    if (!passwordHash || !passwordOk) throw forbidden("wrong_password");

    await withTransaction(async (tx) => {
        await inventoryService.forfeitAllGold(userId, tx);
        const deleted = await authRepo.deleteUser(userId, tx);
        if (!deleted) throw unauthorized();
    });

    return { deleted: true };
}
