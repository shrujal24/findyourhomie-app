# Welcome

Status: in review
Tier: emotional
Route: `/`
Mockup: `handoff-v1.png` (v1.0), with the decisions below, which win over the picture

## Decisions (22 December 2026)

- One screen. No slides, no dots.
- New description. Same headline.
- The deeper coral, #F65441, is approved for the headline. #FF6B5B stays the brand coral.
- The original "h" logo. The house logo in the mockup was a mistake.
- Desktop: words and actions on the left, artwork on the right.
- No decoration that competes with the content. The corner shapes are gone.
- Artwork comes from its own file, never cropped or redrawn.

## Purpose

Introduce findyourhomie and its value, then lead people to sign up. For new and returning users.

## Content

- Logo and wordmark
- "Good rooms." in deep teal, "Better roommates." in coral, with a coral underline
- "Find roommates who match your lifestyle, not just your budget."
- The three friends
- Button: "Get started", with an arrow
- Link: "I already have an account · Log in"

## Actions

| Tap | Result |
| --- | --- |
| Get started | `/sign-up`, a "coming soon" page until that screen is designed |
| Log in | `/log-in`, the same |

## Motion

The logo is still. The rest moves up in turn: 400 ms each, 25 ms apart, all done in 500 ms. The
description and actions also fade in. Nothing moves after that. Off with reduced motion.

## Larger screens

From 1024 px: words on the left, artwork on the right.

## Assets

Still to come. The handoff only shows it inside a flat picture.

| File for `assets/` | Until then |
| --- | --- |
| `characters-welcome.png`, transparent, 2000 x 1200 | A labelled space, already the right size |

## Differences from the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| "Better roommates." in #FF6B5B | #F65441 (`accent-text`) | The brand coral has 2.65 contrast on cream. Large text needs 3; this has 3.18. |
| 28 px corners, 40 px gaps | Homie UI values | Same look: a 56 px button with 28 px corners is a full pill |
