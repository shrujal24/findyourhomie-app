/**
 * Everything that can go wrong on the account screens, and what we say about it. Shared by server and
 * browser. The wording lives here only, so approved copy is changed in one place.
 */
export const PROBLEMS = {
  email_invalid: { field: "email", message: "Enter a valid email, like name@example.com." },
  password_missing: { field: "password", message: "Enter your password." },
  password_short: { field: "password", message: "Use at least 8 characters." },
  password_long: { field: "password", message: "That password is too long. Try a shorter one." },
  password_weak: { field: "password", message: "That password is too easy to guess. Try a longer one." },
  password_same: { field: "password", message: "That's your current password. Choose a new one." },
  code_incomplete: { field: "code", message: "Enter all 6 digits from the email." },
  // Supabase gives one answer for a wrong code and an expired one, so we can't tell them apart.
  code_wrong: { field: "code", message: "That code is wrong or has expired. Check it, or send a new one." },
  // Never says which of the two was wrong, so nobody can check who has an account.
  login_wrong: { field: null, message: "That email and password don't match. Try again or reset your password." },
  too_many: { field: null, message: "Too many tries. Wait a few minutes, then try again." },
  google_cancelled: { field: null, message: "Google sign-in was cancelled." },
  google_failed: { field: null, message: "Google sign-in didn't work. Try again or use your email." },
  start_again: { field: null, message: "This took a little too long. Please start again." },
  offline: { field: null, message: "You're offline. Check your connection and try again." },
  unavailable: { field: null, message: "Something went wrong on our side. Please try again." },
  not_ready: { field: null, message: "Accounts aren't open yet." },
} as const satisfies Record<string, { field: "email" | "password" | "code" | null; message: string }>;

export type ProblemCode = keyof typeof PROBLEMS;

export type AuthState =
  | { status: "idle" }
  | { status: "error"; problem: ProblemCode }
  /** `next` is where to go. Without it, stay on this screen (a code was sent again). */
  | { status: "success"; next?: string };

export const IDLE: AuthState = { status: "idle" };
export const isProblem = (code: string | null): code is ProblemCode => code !== null && Object.hasOwn(PROBLEMS, code);
