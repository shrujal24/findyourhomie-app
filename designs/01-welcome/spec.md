# Welcome

Status: in review
Tier: emotional
Route: `/`
Mockups: `handoff-v2.png` for phones (replaces v1) and `handoff-desktop.png`, with the decisions below, which win over the picture

## Decisions (22 December 2026)

- One screen. No slides, no dots.
- New description. Same headline.
- The deeper coral, #F65441, is approved for the headline. #FF6B5B stays the brand coral.
- The original "h" logo. The house logo in the mockup was a mistake.
- Desktop: words and actions on the left, artwork on the right.
- Corner shapes, sparks and a Toronto skyline are back, as in v2, kept clear of the words.
- Artwork comes from its own file, never cropped or redrawn.
- Phones and tablets also get the "Roommates • Rooms • Community" label and the three chips, as on desktop.

## Redesign (25 December 2026)

Shrujal asked for a sign-in screen like Meetup's: real people first, then the ways in. So Welcome now has housemates in the house
from our logo on painted teal, and Google, Sign up with email and Log in with email right there. Apple and Facebook are left out
because we don't have them. The photo is a stand-in Shrujal will replace. This replaces the character artwork and layout below.

## Purpose

Introduce findyourhomie and its value, then lead people to sign up. For new and returning users.

## Content

- Logo and wordmark
- "Good rooms." in deep teal, "Better roommates." in coral, with a coral underline
- "Find roommates who match your lifestyle, not just your budget."
- Label: "Roommates • Rooms • Community"
- The three friends, with three chips: Chai lover, Gamer, Clean space. The chips hide on a phone held sideways, where there is no room.
- Button: "Get started", with an arrow
- Link: "I already have an account · Log in"

## Actions

| Tap | Result |
| --- | --- |
| Get started | `/sign-up`, a "coming soon" page until that screen is designed |
| Log in | `/log-in`, the same |

## Motion

The logo is still. The rest moves up in turn: 400 ms each, 30 ms apart, all done in 600 ms. The
label, description and actions also fade in. Nothing moves after that,
except the chips. Off with reduced motion.

## Larger screens

Tablets use the phone layout with bigger type and artwork. From 1024 px, desktop is its own layout:

- Header with the logo, Log in and Get started.
- Words 45%, artwork 55%, in a 1440 px container (1600 px on screens 1920 px and wider).
- Headline grows from 51 px at 1024 to 64 at 1280 and 88 at 1920.
- Layers: sage blob, Toronto skyline, friends (trimmed to the blob), three floating chips.
- A row of three benefits. Waves frame the corners.
- Chips float by 8 px over 3 seconds. Off with reduced motion.

## Assets

`public/welcome/hero-blob.svg` and `public/welcome/desktop-waves.svg`: used as supplied.

`assets/characters-welcome.png`, transparent, 1619 x 972. Used as supplied.

The skyline had no file, so it is drawn as flat shapes in `src/components/welcome/shapes.tsx`.

## Differences from the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| "Better roommates." in #FF6B5B | #F65441 (`accent-text`) | The brand coral has 2.65 contrast on cream. Large text needs 3; this has 3.18. |
| A loose "h" logo with no circle | The original logo | Brand rule |
| A small scribble by the curly-haired friend | Left out | Looks like a stray mark |
| Desktop: How it works, Features, Community links | Left out | Those pages don't exist |
| Desktop: emoji on the chips and label | Our own icons | Brand rule: custom icons, not emoji |
| 28 px corners, 40 px gaps | Homie UI values | Same look: a 56 px button with 28 px corners is a full pill |
