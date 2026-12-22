"use client";

import { CreatePassword, ForgotPassword, LogIn, ResetPassword, SignUp, VerifyEmail, type ScreenProps } from "@/components/account/screens";
import type { AuthState, ProblemCode } from "@/lib/auth/problems";
import { checkCode, checkEmail, checkNewPassword } from "@/lib/auth/validate";
import { VIEWS } from "./views";

export const BASE = "/account-preview";
const EMAIL = "priya@example.com";

// Sample answers, made up in the browser. Nothing is sent anywhere. Any email works, the code is 123456,
// and the password "wrong-password" fails to log in.
const reply = async (problem: ProblemCode | null, next?: string): Promise<AuthState> => {
  await new Promise((done) => setTimeout(done, 900));
  return problem ? { status: "error", problem } : { status: "success", next };
};
const text = (form: FormData, field: string) => String(form.get(field) ?? "");
const code = (form: FormData) => checkCode(text(form, "code")) ?? (text(form, "code") === "123456" ? null : "code_wrong");

const actions: NonNullable<ScreenProps["actions"]> = {
  signUp: (_, form) => reply(checkEmail(text(form, "email")), `${BASE}/verify-email`),
  verifyEmail: (_, form) => reply(code(form), `${BASE}/create-password`),
  createPassword: (_, form) => reply(checkNewPassword(text(form, "password")), "/onboarding"),
  logIn: (_, form) => reply(checkEmail(text(form, "email")) ?? (!text(form, "password") ? "password_missing" : text(form, "password") === "wrong-password" ? "login_wrong" : null), "/homies"),
  forgotPassword: (_, form) => reply(checkEmail(text(form, "email")), `${BASE}/reset-password`),
  checkResetCode: (_, form) => reply(code(form)),
  setNewPassword: (_, form) => reply(checkNewPassword(text(form, "password")), "/homies"),
  resendEmailCode: () => reply(null),
  resendResetCode: () => reply(null),
  continueWithGoogle: () => reply("google_cancelled"),
  logOut: () => reply(null, "/"),
};

export function Preview({ path }: { path: string }) {
  const view = VIEWS.find((v) => v.path === path)!;
  const props: ScreenProps = { actions, initial: view.problem && { status: "error", problem: view.problem }, code: view.problem === "code_wrong" ? "482913" : view.problem === "code_incomplete" ? "48" : "" };
  const email = view.expired ? null : EMAIL;
  switch (view.screen) {
    case "sign-up": return <SignUp {...props} />;
    case "log-in": return <LogIn {...props} />;
    case "verify-email": return <VerifyEmail {...props} email={email} />;
    case "create-password": return <CreatePassword {...props} email={email} ready={!view.expired} />;
    case "forgot-password": return <ForgotPassword {...props} />;
    case "reset-password": return <ResetPassword {...props} email={email} ready={false} />;
    case "new-password": return <ResetPassword {...props} email={email} ready />;
  }
}
