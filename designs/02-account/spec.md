# Account screens

Status: draft, waiting for designs
Tier: functional. Solid surfaces, clear headings, no stickers, no glass.

## Decisions (22 December 2026)

- Launch with Google and email only.
- No Apple and no phone codes for now. Leave room to add them as extra buttons later.
- Email accounts have a password, email verification and password recovery.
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
| Email already has an account | Sign up, by email rather than on screen, so nobody can check who has one |
| Weak password | Sign up, Reset password |
| Wrong code, expired code, too many tries | Email verification, Reset password |
| Google cancelled or failed | Sign up, Log in |
| No connection | All |
| Success: email verified, password changed | Then straight into the app |

## Suggested: codes instead of email links

On iPhone, a link in an email opens in Safari, not in the installed app, so the person would end up
signed in to the wrong place. A six-digit code typed into the app avoids that. It is sent by email, so
it isn't an SMS code and costs nothing extra.

## Needed before connecting it

1. A Supabase project. Keys go in `.env.local` and Vercel, never in chat or in the repo.
2. A Google sign-in client, created in Google Cloud.
3. An email sending service. Supabase's built-in one is only meant for testing.
4. Terms and privacy pages to link to.
