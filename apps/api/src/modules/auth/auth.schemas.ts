import type { Schema } from "../../validation/validate.js"
import { email, profileString, str } from "../../validation/typeValidation.js"
import { AUTH } from "../../constants.js"

export const signUpSchema = {
    userName: str({ minLength: 1, maxLength: 50 }),
    email,
    password: str({ minLength: 8, maxLength: 128, trim: false }),
    profileString,
} satisfies Schema

export const updateProfileStringSchema = {
    profileString,
} satisfies Schema

export const emailVerificationSchema = {
    emailCode: str({minLength: 0, maxLength: 7}),
} satisfies Schema

export const loginSchema = {
    email,
    password: str({ minLength: 8, maxLength: 128, trim: false }),
} satisfies Schema

export const deleteAccountSchema = {
    password: str({ minLength: 1, maxLength: 128, trim: false }),
} satisfies Schema

export const forgotPasswordSchema = {
    email,
} satisfies Schema

export const resetPasswordSchema = {
    email,
    code: str({ minLength: AUTH.EMAIL_CODE_DIGITS, maxLength: AUTH.EMAIL_CODE_DIGITS }),
    password: str({ minLength: 8, maxLength: 128, trim: false }),
} satisfies Schema
