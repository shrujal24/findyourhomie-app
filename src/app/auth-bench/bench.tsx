"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/fields";
import * as actions from "@/lib/auth/actions";
import type { AuthState } from "@/lib/auth/problems";
import { useAuthAction, useResendTimer } from "@/lib/auth/use-auth-action";

type Field = "email" | "password" | "code";
type Action = (state: AuthState, form: FormData) => Promise<AuthState>;

const FORMS: { name: string; action: Action; fields: Field[] }[] = [
  { name: "Sign up", action: actions.signUp, fields: ["email", "password"] },
  { name: "Log in", action: actions.logIn, fields: ["email", "password"] },
  { name: "Verify email", action: actions.verifyEmail, fields: ["code"] },
  { name: "Resend email code", action: actions.resendEmailCode, fields: [] },
  { name: "Forgot password", action: actions.forgotPassword, fields: ["email"] },
  { name: "Resend reset code", action: actions.resendResetCode, fields: [] },
  { name: "Check reset code", action: actions.checkResetCode, fields: ["code"] },
  { name: "Set new password", action: actions.setNewPassword, fields: ["password"] },
  { name: "Continue with Google", action: actions.continueWithGoogle, fields: [] },
  { name: "Log out", action: actions.logOut, fields: [] },
];

export function Bench() {
  const timer = useResendTimer();
  return (
    <main className="mx-auto grid max-w-md gap-8 px-(--gutter) py-8">
      <h1 className="font-display text-heading font-bold">Account test bench</h1>
      <p>Resend in <span data-testid="timer">{timer.left}</span> <button type="button" className="min-h-11 text-primary" onClick={timer.restart}>Restart timer</button></p>
      {FORMS.map((form) => <BenchForm key={form.name} {...form} />)}
    </main>
  );
}

function BenchForm({ name, action, fields }: (typeof FORMS)[number]): ReactNode {
  const auth = useAuthAction(action);
  return (
    <form {...auth.form} aria-label={name} className="grid gap-4">
      {fields.map((field) => (
        <TextField key={field} name={field} label={field} type={field === "code" ? "text" : field} error={auth.errorFor(field)} autoComplete="off" />
      ))}
      <Button type="submit" loading={auth.loading}>{name}</Button>
      <p role="status">{auth.error ?? (auth.done ? "Done" : "")}</p>
    </form>
  );
}
