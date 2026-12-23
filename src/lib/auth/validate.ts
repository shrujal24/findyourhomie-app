import type { ProblemCode } from "./problems";

// Shared by the server, which decides, and the screens, which can check early.
export const PASSWORD_MIN = 8;
export const CODE_LENGTH = 6;
/** Seconds before another code can be sent. Must match Supabase's minimum interval per user. */
export const RESEND_SECONDS = 60;

export const cleanEmail = (value: unknown) => String(value ?? "").trim().toLowerCase();
/** Accepts "123 456" and "123-456", as people paste them. */
export const cleanCode = (value: unknown) => String(value ?? "").replace(/[\s-]/g, "");

export const checkEmail = (email: string): ProblemCode | null =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : "email_invalid";

export function checkNewPassword(password: string): ProblemCode | null {
  if ([...password].length < PASSWORD_MIN) return "password_short";
  // Supabase can't store more than 72 bytes.
  return new TextEncoder().encode(password).length > 72 ? "password_long" : null;
}

export const checkCode = (code: string): ProblemCode | null => (new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code) ? null : "code_incomplete");
