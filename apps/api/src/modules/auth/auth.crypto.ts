import bcrypt from "bcrypt";
import { randomBytes, createHash, randomInt, createHmac, timingSafeEqual } from "node:crypto";
import { AUTH } from "../../constants.js";


export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, AUTH.PASSWORD_SALT_ROUNDS);
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  return bcrypt.compare(password, stored);
}


export function generateSessionToken(): string {
  return randomBytes(AUTH.SESSION_TOKEN_BYTES).toString("base64url");
}
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}



const CODE_SECRET = process.env.CODE_SECRET!;

export function generateEmailCode(): string {
  return randomInt(0, 10 ** AUTH.EMAIL_CODE_DIGITS).toString().padStart(AUTH.EMAIL_CODE_DIGITS, "0");
}

export function hashEmailCode(code: string): string {
  return createHmac("sha256", CODE_SECRET).update(code).digest("hex");
}

export function emailCodesMatch(code: string, storedHash: string): boolean {
  const a = Buffer.from(hashEmailCode(code), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
