# Screen handoffs

One folder per screen. ChatGPT designs it, Shrujal approves it, Claude builds it.

```
designs/
  02-sign-up/
    spec.md            copied from _template and filled in
    mockup-390.png     the approved phone design
    mockup-1440.png    desktop, if designed
    assets/            separate artwork files
```

## Handing over a screen

1. Copy `_template` and name it with the next number and the screen, such as `02-sign-up`.
2. Add the mockup. 390 x 844, exported at 2x or 3x, with nothing around it: no phone frame.
3. Add every illustration as its own file in `assets/`, with a transparent background. Artwork can't be
   cut cleanly out of a mockup.
4. Fill in `spec.md`. Short is fine. Leave a line blank if you don't know.
5. Set `Status: approved`, then ask Claude to build that folder.

## Status

| Status | Meaning |
| --- | --- |
| draft | Still being designed. Not built. |
| approved | Ready to build |
| in review | Built, on a preview link, waiting for Shrujal |
| done | Approved and merged |

## Screens

| Folder | Screen | Status | Waiting for |
| --- | --- | --- | --- |
| `01-welcome` | Welcome | in review | Final approval |
| `02-account` | Sign up, log in, email verification, password recovery | draft | Designs |
| `03-splash` | Homie Pulse splash | in review | Final approval |
| `04-onboarding` | Onboarding | in review | A check on a phone (first four questions), then the rest |

When the mockup and Homie UI disagree on a small value, such as 22 px against 24, the system wins.
When they disagree on something you can see, Claude asks.
