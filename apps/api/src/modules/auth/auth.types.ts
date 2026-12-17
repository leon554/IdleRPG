import { EmailVerificationPurpose } from "../../constants.js";

export type Purpose = (typeof EmailVerificationPurpose)[keyof typeof EmailVerificationPurpose];