# Welcome

Status: in review
Tier: emotional
Route: `/`
Mockup: `handoff-v1.png` (v1.0, supplied by Shrujal on 22 December 2026)

## Purpose

Introduce findyourhomie and its value, then lead people to sign up. For new and returning users.

## Content

- Logo and wordmark
- "Good rooms." in deep teal, "Better roommates." in coral, with a coral underline
- "We're building a better way to find roommates who match your lifestyle, not just your budget."
- The three friends
- Three dots, first active
- Button: "Get started", with an arrow
- Link: "I already have an account · Log in"

## Actions

| Tap | Result |
| --- | --- |
| Get started | `/sign-up`, a "coming soon" page until that screen is designed |
| Log in | `/log-in`, the same |

## Motion

Each part fades up in turn: 400 ms each, 60 ms apart. Off with reduced motion.

## Larger screens

From 1024 px: words on the left, artwork on the right, no dots. Not in the handoff, so please review.

## Assets

The handoff shows these files inside one flat picture. The files themselves haven't arrived.

| File for `assets/` | Until then |
| --- | --- |
| `characters-welcome.png`, transparent, 2000 x 1200 | A labelled space, already the right size |
| `app-icon.png`, 1024 x 1024 | The current circle logo |
| `logo-wordmark.png`, transparent | Not needed: the wordmark is live text |

## Differences from the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| "Better roommates." in #FF6B5B | #F65441 (`accent-text`) | The brand coral has 2.65 contrast on cream. Large text needs 3; this has 3.18. |
| 28 px corners, 40 px gaps, animation up to 500 ms | Homie UI values | Same look: a 56 px button with 28 px corners is a full pill |
| Fading colour in the corners | Flat colour | Homie UI avoids gradients |

## Open questions

1. What are the second and third slides? The dots don't do anything until they exist.
2. "We're building" is waitlist wording. Change it for launch?
