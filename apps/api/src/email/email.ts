import { Resend } from "resend";
import { EMAIL } from "../constants.js";
import { env, type EmailConfig } from "../env.js";

export type EmailMessage = {
    to: string;
    subject: string;
    text: string;
    html: string;
};

export type SendResult = "sent" | "disabled";

export class EmailSendError extends Error {
    constructor(message: string, options?: ErrorOptions) {
        super(message, options);
        this.name = "EmailSendError";
    }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new EmailSendError(`Email provider did not respond within ${ms}ms`)), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export function createEmailSender(config: EmailConfig | undefined, timeoutMs: number = EMAIL.SEND_TIMEOUT_MS) {
    const resend = config ? new Resend(config.resendApiKey) : null;

    return async function sendEmail(message: EmailMessage): Promise<SendResult> {
        if (!resend || !config) return "disabled";

        let response: Awaited<ReturnType<typeof resend.emails.send>>;
        try {
            response = await withTimeout(
                resend.emails.send({ from: config.from, replyTo: EMAIL.SUPPORT_ADDRESS, ...message }),
                timeoutMs,
            );
        } catch (err) {
            if (err instanceof EmailSendError) throw err;
            throw new EmailSendError("Email provider request failed", { cause: err });
        }

        if (response.error) {
            throw new EmailSendError(`Email provider rejected the email: ${response.error.name}`, { cause: response.error });
        }
        return "sent";
    };
}

export const sendEmail = createEmailSender(env.email);
