# Onboarding

Status: first question approved and built, waiting for a check on a phone. The other two screens are in review
Route: `/onboarding-preview` (previews only) until approved, then `/onboarding`
Mockup: `mockup-1-intent.png` for the first question. Claude designs the rest in working code, at Shrujal's request (22 December 2026).

## Purpose

A new person ends with a matchable profile in under two minutes. It should feel like a friendly chat, not a form.

## This round

| Screen | Tier | Notes |
| --- | --- | --- |
| What brings you here? | Functional | Three solid choices with clay objects, a pale skyline above Continue |
| What do you eat? | Functional | The layout for every lifestyle question |
| You're all set. | Emotional | Friends lean over the new profile, one burst of confetti |

## Rules

- Nothing is picked in advance on the first question. Tapping Continue too early says what is missing.
- One answer: real radio buttons. Several answers: toggle buttons. A tick marks each pick, never colour alone.
- "Jain food", not "Jain": it asks about food, never religion.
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

## Still to design

Basics, where and when, the other lifestyle questions, deal-breakers, about me. The house-window
idea for the first question was not chosen; it is in the history at d91b622.
