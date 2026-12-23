# Onboarding

Status: first two questions built, waiting for Shrujal's check on a phone. You're all set is a design preview
Route: `/onboarding`, `/onboarding/food`. Designs with sample answers: `/onboarding-preview` (previews only)
Mockup: `mockup-1-intent.png` for the first question, `FYH-food/` for food. Claude designs the rest in working code, at Shrujal's request (22 December 2026).

## Purpose

A new person ends with a matchable profile in under two minutes. It should feel like a friendly chat, not a form.

## This round

| Screen | Tier | Notes |
| --- | --- | --- |
| What brings you here? | Functional | Three solid choices with clay objects, a pale skyline above Continue |
| What do you eat? | Functional | From `FYH-food/`. The layout for every lifestyle question |
| You're all set. | Emotional | Friends lean over the new profile, one burst of confetti |

## Rules

- Nothing is picked in advance on the first question. Tapping Continue too early says what is missing.
- One answer: real radio buttons. Several answers: toggle buttons. A tick marks each pick, never colour alone.
- Food is what someone chooses to eat. Never use it to guess or ask about religion or caste.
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

## Still to design

Basics, where and when, the other lifestyle questions, deal-breakers, about me. The house-window
idea for the first question was not chosen; it is in the history at d91b622.
