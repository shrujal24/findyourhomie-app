# Onboarding

Status: draft, first round on a preview, waiting for Shrujal to pick a direction
Route: `/onboarding-preview` (previews only) until approved, then `/onboarding`
Mockup: none. Claude designs these in working code, at Shrujal's request (22 December 2026).

## Purpose

A new person ends with a matchable profile in under two minutes. It should feel like a friendly chat, not a form.

## This round

| Screen | Tier | Notes |
| --- | --- | --- |
| What brings you here? A | Functional | Three solid choices, skyline under them |
| What brings you here? B | Functional, with one picture | Our friends through a house-shaped window. The view moves to one friend, or all three |
| What do you eat? | Functional | The layout for every lifestyle question |
| You're all set. | Emotional | Friends lean over the new profile, one burst of confetti |

## Rules

- Nothing is picked in advance on the first question. Tapping Continue too early says what is missing.
- One answer: real radio buttons. Several answers: toggle buttons. A tick marks each pick, never colour alone.
- "Jain food", not "Jain": it asks about food, never religion.
- "You're all set." shows only once the profile is really saved.

## Motion

Progress carries on from the step before (400 ms). The window view moves in 600 ms. Confetti plays once,
about 1.6 seconds, and doesn't show with reduced motion.

## Assets

Uses the approved `designs/01-welcome/assets/characters-welcome.png` and our own lifestyle icons.
Optional for direction A: three clay objects (house, key, two chai mugs) to replace the drawn icons.

## Still to design

Basics, where and when, the other lifestyle questions, deal-breakers, about me. Once a direction is picked,
its components go in `/styleguide` and `COMPONENTS.md`, and the other direction is deleted.
