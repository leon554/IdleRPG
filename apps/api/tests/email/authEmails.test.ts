import { describe, expect, it } from "vitest";
import { EmailVerificationPurpose } from "../../src/constants.js";
import { emailCodeMessage } from "../../src/modules/auth/auth.emails.js";

const CODE = "482913";

describe("emailCodeMessage", () => {
    it("builds the verification email", () => {
        const message = emailCodeMessage("player@example.test", EmailVerificationPurpose.EmailVerification, CODE);

        expect(message.to).toBe("player@example.test");
        expect(message.subject).toBe(`Your Idlesmith verification code: ${CODE}`);
        expect(message.text).toContain(`Your code: ${CODE}`);
        expect(message.text).toContain("expires in 10 minutes");
        expect(message.text).toContain("support@idlesmith.app");
        expect(message.html).toContain(`>${CODE}</div>`);
        expect(message.html).toContain("Verify your email");
    });

    it("builds the password reset email", () => {
        const message = emailCodeMessage("player@example.test", EmailVerificationPurpose.PasswordReset, CODE);

        expect(message.subject).toBe(`Your Idlesmith password reset code: ${CODE}`);
        expect(message.text).toContain("choose a new password");
        expect(message.text).toContain("Your password won't change");
        expect(message.html).toContain("Reset your password");
    });
});
