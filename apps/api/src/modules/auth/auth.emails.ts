import { AUTH, EMAIL, EmailVerificationPurpose, MINUTE_MS } from "../../constants.js";
import type { EmailMessage } from "../../email/email.js";
import type { Purpose } from "./auth.types.js";

type CodeEmailCopy = {
    subject: string;
    heading: string;
    intro: string;
    ignore: string;
};

const COPY = {
    [EmailVerificationPurpose.EmailVerification]: {
        subject: "Your Idlesmith verification code",
        heading: "Verify your email",
        intro: "Enter this code in Idlesmith to verify your email and start playing.",
        ignore: "If you didn't create an Idlesmith account, you can safely ignore this email.",
    },
    [EmailVerificationPurpose.PasswordReset]: {
        subject: "Your Idlesmith password reset code",
        heading: "Reset your password",
        intro: "Enter this code in Idlesmith to choose a new password.",
        ignore: "If you didn't ask to reset your password, you can safely ignore this email. Your password won't change.",
    },
} as const satisfies Record<Purpose, CodeEmailCopy>;

const COLORS = {
    header: "#121315",
    page: "#f2f2f3",
    card: "#ffffff",
    text: "#1d1e21",
    muted: "#6b6e76",
    codeBackground: "#f2f2f3",
} as const;

const expiryMinutes = () => Math.round(AUTH.EMAIL_CODE_EXPIRATION_MS / MINUTE_MS);

function renderText(copy: CodeEmailCopy, code: string): string {
    return [
        copy.heading,
        "",
        copy.intro,
        "",
        `Your code: ${code}`,
        "",
        `This code expires in ${expiryMinutes()} minutes.`,
        "",
        copy.ignore,
        "",
        `Need help? Email ${EMAIL.SUPPORT_ADDRESS}`,
    ].join("\n");
}

function renderHtml(copy: CodeEmailCopy, code: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${copy.subject}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.page};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.page};padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:${COLORS.card};border-radius:12px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${COLORS.text};">
<tr><td style="background:${COLORS.header};padding:20px 28px;color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.5px;">Idlesmith</td></tr>
<tr><td style="padding:28px 28px 8px;">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">${copy.heading}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.5;">${copy.intro}</p>
<div style="background:${COLORS.codeBackground};border-radius:8px;padding:16px;text-align:center;font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:8px;">${code}</div>
<p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:${COLORS.muted};">This code expires in ${expiryMinutes()} minutes.</p>
</td></tr>
<tr><td style="padding:20px 28px 28px;font-size:13px;line-height:1.5;color:${COLORS.muted};">
<p style="margin:0 0 8px;">${copy.ignore}</p>
<p style="margin:0;">Need help? Email <a href="mailto:${EMAIL.SUPPORT_ADDRESS}" style="color:${COLORS.muted};">${EMAIL.SUPPORT_ADDRESS}</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function emailCodeMessage(to: string, purpose: Purpose, code: string): EmailMessage {
    const copy = COPY[purpose];
    return {
        to,
        subject: `${copy.subject}: ${code}`,
        text: renderText(copy, code),
        html: renderHtml(copy, code),
    };
}
