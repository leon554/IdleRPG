import { beforeEach, describe, expect, it, vi } from "vitest";

const { send, constructedWith } = vi.hoisted(() => ({
    send: vi.fn(),
    constructedWith: vi.fn(),
}));

vi.mock("resend", () => ({
    Resend: class {
        emails = { send };
        constructor(apiKey: string) {
            constructedWith(apiKey);
        }
    },
}));

const { createEmailSender, EmailSendError } = await import("../../src/email/email.js");

const CONFIG = { resendApiKey: "re_test_key", from: "Idlesmith <noreply@idlesmith.app>" };
const MESSAGE = { to: "player@example.test", subject: "Subject", text: "Text", html: "<p>Html</p>" };

describe("createEmailSender", () => {
    beforeEach(() => {
        send.mockReset();
        constructedWith.mockReset();
    });

    it("skips sending when no provider is configured", async () => {
        const sendEmail = createEmailSender(undefined);

        await expect(sendEmail(MESSAGE)).resolves.toBe("disabled");
        expect(constructedWith).not.toHaveBeenCalled();
        expect(send).not.toHaveBeenCalled();
    });

    it("sends from the configured address with support as reply-to", async () => {
        send.mockResolvedValue({ data: { id: "email-1" }, error: null });
        const sendEmail = createEmailSender(CONFIG);

        await expect(sendEmail(MESSAGE)).resolves.toBe("sent");
        expect(constructedWith).toHaveBeenCalledWith("re_test_key");
        expect(send).toHaveBeenCalledWith({
            from: CONFIG.from,
            replyTo: "support@idlesmith.app",
            ...MESSAGE,
        });
    });

    it("throws when the provider rejects the email", async () => {
        send.mockResolvedValue({ data: null, error: { name: "daily_quota_exceeded", message: "quota", statusCode: 429 } });
        const sendEmail = createEmailSender(CONFIG);

        const error = await sendEmail(MESSAGE).catch((err: unknown) => err);
        expect(error).toBeInstanceOf(EmailSendError);
        expect((error as Error).message).toContain("daily_quota_exceeded");
    });

    it("wraps network failures", async () => {
        const networkError = new Error("socket hang up");
        send.mockRejectedValue(networkError);
        const sendEmail = createEmailSender(CONFIG);

        const error = await sendEmail(MESSAGE).catch((err: unknown) => err);
        expect(error).toBeInstanceOf(EmailSendError);
        expect((error as Error).cause).toBe(networkError);
    });

    it("gives up when the provider does not respond in time", async () => {
        send.mockReturnValue(new Promise(() => {}));
        const sendEmail = createEmailSender(CONFIG, 20);

        await expect(sendEmail(MESSAGE)).rejects.toThrow(/did not respond within 20ms/);
    });
});
