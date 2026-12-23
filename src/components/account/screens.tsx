"use client";

import { LockKeyhole, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState, type ReactNode } from "react";
import { GoogleMark } from "@/components/brand/google-mark";
import { OtpInput, PasswordField, TextField } from "@/components/ui/fields";
import * as server from "@/lib/auth/actions";
import { isProblem, PROBLEMS, type AuthState } from "@/lib/auth/problems";
import { useAuthAction } from "@/lib/auth/use-auth-action";
import { PASSWORD_MIN } from "@/lib/auth/validate";
import { AboutChips, BackLink, FormError, Fresh, LINK, ResendCode, ScreenHeading, StartAgain, SubmitButton, useFocusOnShow } from "./parts";

/** The preview pages swap in sample actions and starting states. The real pages pass neither. */
export type ScreenProps = { actions?: typeof server; initial?: AuthState; code?: string };

const EMAIL = { type: "email", name: "email", label: "Email", inputMode: "email", autoCapitalize: "none", autoCorrect: "off", spellCheck: false, placeholder: "name@example.com", reserve: true, icon: <Mail size={20} /> } as const;
const PASSWORD_RULE = `At least ${PASSWORD_MIN} characters`;

export function SignUp({ actions = server, initial }: ScreenProps) {
  const auth = useAuthAction(actions.signUp, initial);
  const google = useAuthAction(actions.continueWithGoogle);
  return (
    <>
      <ScreenHeading expressive sparks title="Find your people">A better roommate experience starts here.</ScreenHeading>
      <div className="stagger">
        <AboutChips />
        <Google from="/sign-up" google={google} blocked={auth.loading} />
        <form {...auth.form} aria-label="Sign up">
          <TextField {...EMAIL} autoComplete="email" enterKeyHint="go" error={auth.errorFor("email")} />
          <div className="mt-1"><SubmitButton auth={auth} blocked={google.loading}>Continue</SubmitButton></div>
          <FormError message={auth.error} />
        </form>
        <p className="mt-6 text-center text-small text-balance text-ink-soft">
          By continuing, you agree to our <Link href="/terms" className={LINK}>Terms of Service</Link> and <Link href="/privacy" className={LINK}>Privacy Policy</Link>.
        </p>
      </div>
    </>
  );
}

export function LogIn({ actions = server, initial }: ScreenProps) {
  const auth = useAuthAction(actions.logIn, initial);
  const google = useAuthAction(actions.continueWithGoogle);
  return (
    <>
      <ScreenHeading expressive title="Welcome back">Pick up where you left off.</ScreenHeading>
      <div className="stagger">
        <Google from="/log-in" google={google} blocked={auth.loading} />
        <form {...auth.form} aria-label="Log in">
          <TextField {...EMAIL} autoComplete="username" enterKeyHint="next" error={auth.errorFor("email")} />
          <PasswordField name="password" label="Password" autoComplete="current-password" enterKeyHint="go" reserve icon={<LockKeyhole size={20} />} className="mt-1" error={auth.errorFor("password")}
            aside={<Link href="/forgot-password" className="inline-flex min-h-11 shrink-0 items-center rounded-full font-semibold text-primary underline underline-offset-2">Forgot password?</Link>}
          />
          <div className="mt-1"><SubmitButton auth={auth} blocked={google.loading}>Log in</SubmitButton></div>
          <FormError message={auth.error} />
        </form>
      </div>
    </>
  );
}

function Google({ from, google, blocked }: { from: string; google: ReturnType<typeof useAuthAction>; blocked: boolean }) {
  const start = () => {
    if (blocked) return;
    const form = new FormData();
    form.set("from", from);
    google.run(form);
  };
  return (
    <>
      <SubmitButton auth={google} blocked={blocked} glass icon={<GoogleMark />} onClick={start}>Continue with Google</SubmitButton>
      {google.error ? <FormError message={google.error} /> : !google.loading && <Suspense><GoogleProblem /></Suspense>}
      <div className="my-6 flex items-center gap-3 text-small text-ink-soft"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
    </>
  );
}

/** Google's answer arrives in the address, after a trip to another site. */
function GoogleProblem() {
  const problem = useSearchParams().get("problem");
  return isProblem(problem) ? <FormError message={PROBLEMS[problem].message} /> : null;
}

export function VerifyEmail(props: ScreenProps & { email: string | null }) {
  return <Fresh><VerifyEmailForm {...props} /></Fresh>;
}

function VerifyEmailForm({ email, actions = server, initial, code }: ScreenProps & { email: string | null }) {
  const auth = useAuthAction(actions.verifyEmail, initial);
  const resend = useAuthAction(actions.resendEmailCode);
  if (!email && !auth.loading) return <StartAgain href="/sign-up" label="Back to sign up">Enter your email again and we&apos;ll pick up from there.</StartAgain>;
  return (
    <>
      <BackLink href="/sign-up">Change email</BackLink>
      <ScreenHeading title="Check your email">Look for a six-digit code at <Address>{email}</Address>.</ScreenHeading>
      <CodeForm auth={auth} restart="/sign-up" initialCode={code} />
      <ResendCode auth={resend} />
      <p className="mt-4 text-center text-small text-balance text-ink-soft">
        No code? Check spam. If you already have an account, <Link href="/log-in" className={LINK}>log in</Link> or <Link href="/forgot-password" className={LINK}>reset your password</Link>.
      </p>
    </>
  );
}

export function CreatePassword(props: ScreenProps & { ready: boolean; email: string | null }) {
  return <Fresh><CreatePasswordForm {...props} /></Fresh>;
}

function CreatePasswordForm({ ready, email, actions = server, initial }: ScreenProps & { ready: boolean; email: string | null }) {
  const auth = useAuthAction(actions.createPassword, initial);
  if (!ready && !auth.loading) return <StartAgain href="/forgot-password" label="Get a new code">For your security, this step times out. Get a new code to choose your password.</StartAgain>;
  return (
    <>
      <ScreenHeading title="Make it yours">Choose a password for your account.</ScreenHeading>
      <PasswordForm auth={auth} email={email} label="Password" name="Create password">Create account</PasswordForm>
    </>
  );
}

export function ForgotPassword({ actions = server, initial }: ScreenProps) {
  const auth = useAuthAction(actions.forgotPassword, initial);
  return (
    <>
      <BackLink href="/log-in">Back to log in</BackLink>
      <ScreenHeading title="Reset your password">Enter your email and we&apos;ll send a code if it has an account.</ScreenHeading>
      <form {...auth.form} aria-label="Forgot password" className="animate-rise">
        <TextField {...EMAIL} autoComplete="username" enterKeyHint="send" error={auth.errorFor("email")} />
        <div className="mt-2"><SubmitButton auth={auth}>Send code</SubmitButton></div>
        <FormError message={auth.error} />
      </form>
    </>
  );
}

export function ResetPassword(props: ScreenProps & { ready: boolean; email: string | null }) {
  return <Fresh><ResetPasswordSteps {...props} /></Fresh>;
}

function ResetPasswordSteps({ ready, email, actions = server, initial, code }: ScreenProps & { ready: boolean; email: string | null }) {
  const check = useAuthAction(actions.checkResetCode, ready ? undefined : initial);
  const resend = useAuthAction(actions.resendResetCode);
  const save = useAuthAction(actions.setNewPassword, ready ? initial : undefined);

  // `ready` comes from the server, so refreshing the page after the code keeps people on step 2.
  if (ready || check.done || save.loading) {
    return (
      <div key="password">
        <ScreenHeading title="Choose a new password">You&apos;ll be signed out on your other devices.</ScreenHeading>
        <PasswordForm auth={save} email={email} label="New password" name="Choose a password">Save password</PasswordForm>
      </div>
    );
  }
  if (!email && !check.loading) return <StartAgain href="/forgot-password" label="Get a new code">Enter your email again and we&apos;ll pick up from there.</StartAgain>;
  return (
    <div key="code">
      <BackLink href="/forgot-password">Change email</BackLink>
      <ScreenHeading title="Check your email">If there&apos;s an account for <Address>{email}</Address>, a six-digit code is on its way.</ScreenHeading>
      <CodeForm auth={check} restart="/forgot-password" initialCode={code} />
      <ResendCode auth={resend} />
    </div>
  );
}

const Address = ({ children }: { children: ReactNode }) => <span className="font-semibold break-words text-ink">{children}</span>;

function CodeForm({ auth, restart, initialCode = "" }: { auth: ReturnType<typeof useAuthAction>; restart: string; initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const first = useFocusOnShow();
  return (
    <form {...auth.form} aria-label="Enter code" className="animate-rise">
      <OtpInput ref={first} name="code" label="Six-digit code" value={code} onChange={setCode} error={auth.errorFor("code")} success={auth.finished ? "Code confirmed" : undefined} full />
      <div className="mt-2"><SubmitButton auth={auth}>Verify code</SubmitButton></div>
      <FormError message={auth.error} action={auth.expired ? { href: restart, label: "Start again" } : undefined} />
    </form>
  );
}

function PasswordForm({ auth, email, label, name, children }: { auth: ReturnType<typeof useAuthAction>; email: string | null; label: string; name: string; children: ReactNode }) {
  const [longEnough, setLongEnough] = useState(false);
  const first = useFocusOnShow();
  return (
    <form {...auth.form} aria-label={name} className="animate-rise">
      {/* Tells password managers which account this password belongs to. */}
      <input type="email" name="username" autoComplete="username" value={email ?? ""} readOnly tabIndex={-1} aria-hidden="true" className="sr-only" />
      <PasswordField
        ref={first}
        name="password"
        label={label}
        icon={<LockKeyhole size={20} />}
        autoComplete="new-password"
        enterKeyHint="go"
        reserve
        hint={PASSWORD_RULE}
        success={longEnough ? PASSWORD_RULE : undefined}
        error={auth.errorFor("password")}
        onChange={(e) => setLongEnough([...e.target.value].length >= PASSWORD_MIN)}
      />
      <div className="mt-4"><SubmitButton auth={auth}>{children}</SubmitButton></div>
      <FormError message={auth.error} action={auth.expired ? { href: "/forgot-password", label: "Get a new code" } : undefined} />
    </form>
  );
}
