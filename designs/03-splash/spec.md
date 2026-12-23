# Splash screen: Homie Pulse

Status: approved brief, built, waiting for visual approval
Tier: emotional

Built from Shrujal's written brief and [storyboard.png](storyboard.png). Frames and recordings are in `review/`
(`phone-750` is 750 ms in, `o150` is 150 ms into the exit). Replay it at `/styleguide`, under Homie Pulse.

## Decisions

- Timing, layers and rules are in `design-system/DESIGN_SYSTEM.md`, under Homie Pulse.
- The installed app opens at `/` instead of `/homies`. Visitors get Welcome, and `src/proxy.ts` sends signed-in
  people to the app. Links to other pages open their own page.
- `logo-mark.webp` is exported from the original artwork at 444 px, because `logo-mark.png` is too small to be
  sharp here. Run `npm run icons` to make it again.
- The manifest colours are teal, and iPhones get flat teal launch images in `public/startup/`.

## Where it differs from the brief

| Brief | Built | Why |
| --- | --- | --- |
| About 1.8 seconds, and never delay a ready app | About 5.2 seconds on the first launch and 4.6 after that. A tap skips it | Shrujal asked for it slower twice, the second time by 2 seconds, so people can read the name and its line |
| Resume unfinished onboarding | Not yet | Onboarding doesn't exist, so nothing records whether it is finished |
| Pulse around the heart | The warmth starts at the heart's position but shows around the logo | The logo must not be changed or covered |

## Limits

- Phones draw their own launch screen first. We choose its colour, not its animation. An app already on a home
  screen keeps its old launch settings until it is added again (iPhone) or the phone refreshes it (Android).
- On an installed iPhone app the strip behind the clock belongs to iOS and may not be teal.
- If a phone closes the app in the background, opening it again is a new launch.
