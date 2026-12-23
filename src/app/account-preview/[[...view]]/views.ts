import type { ProblemCode } from "@/lib/auth/problems";

type Screen = "sign-up" | "log-in" | "verify-email" | "create-password" | "forgot-password" | "reset-password" | "new-password";
export type View = { path: string; screen: Screen; name: string; problem?: ProblemCode; expired?: boolean };

export const SCREENS: Record<Screen, string> = {
  "sign-up": "Sign up", "verify-email": "Check your email", "create-password": "Create password", "log-in": "Log in",
  "forgot-password": "Forgot password", "reset-password": "Reset: code", "new-password": "Reset: new password",
};

const errors: [Screen, ProblemCode, string][] = [
  ["sign-up", "email_invalid", "Email not valid"], ["sign-up", "offline", "Offline"], ["sign-up", "too_many", "Too many tries"], ["sign-up", "unavailable", "Fault on our side"],
  ["verify-email", "code_wrong", "Wrong or expired code"], ["verify-email", "code_incomplete", "Code not finished"], ["verify-email", "start_again", "Took too long"],
  ["create-password", "password_short", "Password too short"], ["create-password", "password_weak", "Password too easy"], ["create-password", "start_again", "Took too long"],
  ["log-in", "login_wrong", "Wrong email or password"], ["log-in", "password_missing", "No password typed"], ["log-in", "offline", "Offline"], ["log-in", "unavailable", "Fault on our side"],
  ["forgot-password", "email_invalid", "Email not valid"], ["forgot-password", "too_many", "Too many tries"],
  ["reset-password", "code_wrong", "Wrong or expired code"], ["new-password", "password_same", "Same as the old password"],
];

export const VIEWS: View[] = [
  ...(Object.keys(SCREENS) as Screen[]).map((screen) => ({ path: screen, screen, name: "Start" })),
  ...errors.map(([screen, problem, name]) => ({ path: `${screen}/${problem}`, screen, name, problem })),
  { path: "verify-email/expired", screen: "verify-email", name: "Opened without an email", expired: true },
  { path: "create-password/expired", screen: "create-password", name: "Opened too late", expired: true },
];
