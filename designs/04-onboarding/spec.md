# Onboarding

Status: first four questions built, waiting for Shrujal's check on a phone. You're all set is a design preview
Route: `/onboarding`, `/onboarding/about`, `/onboarding/work`, `/onboarding/food`, `/onboarding/photo`. Designs with sample answers: `/onboarding-preview` (previews only)
Mockup: `mockup-1-intent.png` for the first question, `mockup-2-basics.png` for the basics, `FYH-food/` for food. ChatGPT draws the rest in groups, from the prompt of 23 December 2026.

## Purpose

A new person ends with a matchable profile in under two minutes. It should feel like a friendly chat, not a form.

## This round

| Screen | Tier | Notes |
| --- | --- | --- |
| What brings you here? | Functional | Three solid choices with clay objects, a pale skyline above Continue |
| Tell us about you | Functional | First name, date of birth, gender. All three, or Skip |
| What do you do? | Functional | One answer. School or workplace is optional |
| What do you eat? | Functional | From `FYH-food/`. The layout for every lifestyle question |
| Add a photo | Functional | One, optional. Made smaller on the device, which also removes its location. Private to its owner for now |
| You're all set. | Emotional | Friends lean over the new profile, one burst of confetti |

## Rules

- Nothing is picked in advance on the first question. Tapping Continue too early says what is missing.
- "What brings you here?" takes one, two or all three answers, and needs at least one (Shrujal, 24 December 2026).
- One answer: real radio buttons. Several answers: toggle buttons. A tick marks each pick, never colour alone.
- Date of birth is private. Other people only ever see an age. Under 18 can't continue, checked by the page, the server and the database.
- Someone can skip the basics, so they may have no name or confirmed age. Ask again before they can appear to, or contact, anyone.
- Food is what someone chooses to eat. Never use it to guess or ask about religion or caste.
- The first name is filled in from Google when there is one. Date of birth and gender are always asked: a normal Google sign-in doesn't share them.
- Skip saves nothing and keeps earlier answers. Continue with nothing picked saves an empty answer.
- A failed load never shows an empty question. A failed save keeps the picks, and Continue tries again.
- "You're all set." shows only once the profile is really saved.

## Motion

Progress carries on from the step before (400 ms). A picked object grows by 10%. Confetti plays once,
about 1.6 seconds, and doesn't show with reduced motion.

## Assets

Uses the approved `designs/01-welcome/assets/characters-welcome.png` and our own lifestyle icons.

| File in `assets/` | What it is |
| --- | --- |
| `house-from-mockup.png`, `key-from-mockup.png`, `mugs-from-mockup.png` | Temporary. Cut from the mockup, 192 px, for light backgrounds only |

**Missing:** the three original objects as transparent PNGs, 512 px or larger.

## Differences from the mockup

| Mockup | Built | Why |
| --- | --- | --- |
| First choice already picked | Nothing picked | A default would fill our data with answers nobody gave |
| Selected card is taller | All cards the same height | So nothing jumps when you tap |
| Cards, heading and button at different edges | Cards and button share one edge | Alignment |

### Food, against `FYH-food/FYH-food.png`

| Handoff | Built | Why |
| --- | --- | --- |
| Pictures with a faint square haze | Cleaned copies in `assets/food` | The haze showed on the mint tiles. The originals are untouched |
| 14 px gaps, 23 px corners, 42 px heading | 12, 24 and 40 | Our spacing, radius and type scales |
| Thin 1.6 px rings | 2 px | Matches the first question |
| Own fonts and spark file | The app's Outfit, DM Sans and spark | Already loaded, same look |

### Basics, against `mockup-2-basics.png`

| Mockup | Built | Why |
| --- | --- | --- |
| 14 px gaps between tiles | 12 | Same as food |
| Continue is solid | Faded until the answers are there, then solid | Same as the first question. Tapping it early shows what is missing |
| One size of phone | Tiles get shorter on short phones | So more fits above Continue |

## Still to design

Where and when, the other lifestyle questions, deal-breakers, about me. The house-window
idea for the first question was not chosen; it is in the history at d91b622.
