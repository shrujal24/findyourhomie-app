# Account screens

Status: draft, waiting for designs
Tier: functional, with a soothing Gen Z feel. Solid surfaces, clear headings, no stickers, no glass.

## Decisions (22 December 2026)

- Launch with Google and email only.
- No Apple and no phone codes for now. Leave room to add them as extra buttons later.
- Email accounts have a password, email verification and password recovery.
- Six-digit codes by email for verification and password recovery. No links.
- People stay signed in until they log out.
- Original "h" logo and existing brand colours.

## Screens to design, at 390 x 844

| Screen | Route | What it needs |
| --- | --- | --- |
| Sign up | `/sign-up` | Continue with Google; email; password with show/hide; terms and privacy links; link to Log in |
| Log in | `/log-in` | Continue with Google; email; password; Forgot password; link to Sign up |
| Email verification | `/verify-email` | The email address; six-digit code; resend with a timer; change email |
| Forgot password | `/forgot-password` | Email; one message after sending, the same whether or not the account exists |
| Reset password | `/reset-password` | Six-digit code, then a new password with show/hide and its rules |
| Results | on the screens above | See below |

## States to show

| State | Where |
| --- | --- |
| Loading | On the button that was tapped |
| Wrong email or password (one message for both) | Log in |
| No code arrived | Email verification. See the note below |
| Weak password | Sign up, Reset password |
| Wrong or expired code (one message for both), too many tries | Email verification, Reset password |
| Google cancelled or failed | Sign up, Log in |
| Took too long, start again | Email verification, Reset password |
| No connection, or a fault on our side | All |
| Success: email verified, password changed | Then straight into the app |

Draft wording for every error is in `src/lib/auth/problems.ts`. Change it freely in the designs.

## Decision needed before designing Sign up

Ask for the password **after** the email code, not before (recommended).

If a stranger signs up first with your email, Supabase keeps the stranger's password, even when you sign up
again later. You enter the code, your account opens, and the stranger can log in to it. Choosing the
password after the code closes that hole. It also makes Sign up shorter: Google or email, then the code,
then a password. The code currently asks for the password first. This must be settled before accounts open.

## Two things to design for

- **Signing up with an email that already has an account.** Supabase sends no email, and we don't say so on
  screen, because that would let anyone check who has an account. The person would wait for a code that
  never comes. So Email verification needs a line for everyone, such as "No code? Check spam. If you already
  have an account, log in or reset your password."
- **Reset password has two steps on one screen:** the code, then the new password.

## Ready behind the screens

All of it is built and tested against a stand-in for Supabase. See `docs/auth-setup.md` for how it works
and what to set up. Terms and privacy pages are still needed to link to.
