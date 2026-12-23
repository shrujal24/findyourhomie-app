# Account screens

Status: approved direction (V5), built, waiting for visual approval
Tier: functional

The source of truth is [FYH-auth-v5/README.md](FYH-auth-v5/README.md). It replaces every earlier visual
direction for these screens, including `FYH-final-auth/`. How the accounts work has not changed. Screenshots and recordings are in `review/`.

## Decisions (22 December 2026)

- Google and email only. No Apple and no phone codes for now.
- Email, then a six-digit code, then a password, then onboarding.
- Six-digit codes for verification and recovery. No links.
- One message for a wrong or expired code, and one for a wrong email or password.
- Original "h" logo, existing colours, existing artwork.

## Screens

| Screen | Route | Heading |
| --- | --- | --- |
| Sign up | `/sign-up` | Find your people. |
| Email code | `/verify-email` | Check your email |
| Create password | `/create-password` | Make it yours |
| Log in | `/log-in` | Welcome back. |
| Forgot password | `/forgot-password` | Reset your password |
| Reset password | `/reset-password` | Check your email, then Choose a new password |

Only the two emotional headings, Sign up and Log in, end in a coral full stop.

Every state is at `/account-preview` on a Vercel preview, or locally with `ACCOUNT_PREVIEW=1`.

## Approved after the build (22 December 2026)

- The five refinements from the Hallmark audit: steady button labels, a clear focus edge, a faded waiting
  button, calmer loading dots, and our colours for selected text.
- The coral full stop on emotional headings only.

## Where V5 as built differs from the reference image

| Reference | Built | Why |
| --- | --- | --- |
| Altered logo | Original logo | Asked for in the brief |
| White text on #FF6B5B | Bold white on the deeper coral `accent-text` (3.35) | Shrujal asked for white after seeing the dark text. The deeper coral makes it easier to read, but it is still below AA (4.5) |
| Glossy fields and main button | Solid, with a lit edge on the button | Asked for in the brief |
| Keep me signed in, avatars, "Your homies are waiting!", second sign up link | Left out | Asked for in the brief |
| Placeholder-only fields | Visible labels, 14 px corners | V5 README |
| Detailed skyline with trees | The supplied `toronto-skyline.svg`, with CSS hills | The detailed drawing was not supplied |
| Switch 260 ms | 300 ms | Nearest motion token |
| Blur on the coral pill | Highlight, rim and depth, no blur | It slides over one flat colour, so blur shows nothing and costs frames |
| Chip text 13 px | 14 px | Nearest type token |

Tilted chips in the desktop artwork are now straight too. Below 600 px of height the skyline is left out.

## Where the earlier build differed from its handoff

| Handoff | Built | Why |
| --- | --- | --- |
| Focus 180 ms, press 120 to 150, step 350 | 200, 100, 400 | The nearest motion tokens. Pressing must answer within 100 ms |
| Field border #789D99 | #7A9695 | The existing token, almost the same colour |
| Google button | Soft glass with Google's own mark | Google's guide shows a solid button. Check this before launch |

Wording added because the handoff had none: "Pick up where you left off.", "Choose a password for your
account.", "Choose a new password", "You'll be signed out on your other devices." and the "Let's try that
again" screen for steps that time out.

## Still needed

- Onboarding, terms and privacy. Each has a page that says it isn't ready.
- Supabase, an email sender and Google. See `docs/auth-setup.md`.
