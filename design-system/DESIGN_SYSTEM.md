# Homie UI

How findyourhomie looks, moves and behaves. People first, properties second. Elegance through
simplicity.

See it live at `/styleguide`. Values live in [design-tokens.json](design-tokens.json).

## Direction: the hybrid (final, December 2026)

A soothing, premium Gen Z lifestyle brand. Never a SaaS dashboard.

| Share | Ingredient | How it shows up |
| --- | --- | --- |
| About 60% | Editorial minimalism | Expressive headings, one idea per screen, lots of space |
| About 15% | Selective glass | Secondary buttons, segmented controls, floating elements |
| About 15% | Organic and clay | Hand-cut edges, soft shapes, the supplied 3D friends |
| About 10% | Expressive motion | Short, springy, and then still |

The shares describe a balance, not screen area. Page backgrounds, forms, inputs, errors and the main
button are always solid. No full-page glass, neon, dark gradients or heavy blur. For the account screens the
source is `designs/02-account/FYH-auth-v5/README.md`.

**Approved and here to stay (22 December 2026):** the Toronto skyline, the lifestyle chips, the original logo,
the brand colours, selective glass, organic shapes and fluid motion. Design skills such as Hallmark and
Hairline check quality; they don't set rules. A checker calling something decorative is not a reason to
remove it. When a skill and this document disagree, this document wins.

## Philosophy: three tiers

Every screen belongs to one tier. Pick it before designing or building, and note it in the screen's
`spec.md`.

| Tier | Screens | Look and feel | Allowed techniques |
| --- | --- | --- | --- |
| Functional | Accounts, onboarding questions, chat, settings, lists, post a room, filters | Editorial minimalism: generous breathing space, expressive headings, intuitive interactions | Solid forms and surfaces, minimal shadow, `glass-soft` on secondary controls. Characters only beside a form on desktop. On phones, soft corner shapes and the skyline below the form |
| Discovery | Homies and Rooms decks, profiles, listing details, map | Real profile photography, layered depth, subtle motion | Selective liquid glass over photos, layered depth, soft bento for compatibility |
| Emotional | Welcome, it's a match, request accepted, listing filled, empty, success and error states | Warmth and delight | Premium 3D characters, claymorphism, playful lifestyle stickers, celebration animation |

Rules that hold in every tier:

- Forest green #052B20, golden yellow #FFB800 and white are the brand palette everywhere. Gold is rare.
- Whitespace is intentional. Avoid excessive cards, stickers, shadows, gradients, glass effects and
  decorative elements. Add decoration only when it helps someone understand or enjoy the moment.
- UX, accessibility, performance, responsiveness and reliability outrank decoration. If an effect
  costs smoothness or readability, drop it.
- "People who live like you do" sits under the wordmark, as part of `Logo`.
- The headline "Good rooms. Better roommates." appears on the welcome screen (and the website and
  marketing). Functional screens use clear, context-specific headings.

## Principles

1. **One job per screen.** One clear primary action. If something can go, it goes.
2. **People lead.** Faces, names and what you share come before price and square footage.
3. **Space does the work.** Separate things with space first, then a surface, then a line.
4. **Motion explains.** It shows where something came from or went. It never decorates.
5. **Every state is designed.** Loading, empty, error, offline, slow and success.

## Tokens

`design-tokens.json` is the only place values are written. `npm run tokens` turns it into
`src/app/tokens.css` (Tailwind classes) and `src/lib/tokens.ts` (for JavaScript). Never edit those two.
`npm run check` fails if they are out of date or if a component uses its own value.

A rare, deliberate exception goes on a line with a `design-ok: reason` comment.

### Colour

Components use roles, never brand names or hex codes. A dark theme will only need new role values.

| Role | Use |
| --- | --- |
| `canvas` | App background |
| `surface`, `surface-soft` | Cards; quiet fills, chosen tiles, quotes, incoming messages |
| `surface-warm` | A pale gold for cautions only: errors, paused, no connection |
| `ink`, `ink-soft` | Text; supporting text |
| `line`, `line-strong` | Dividers, card outlines, empty tracks; input borders |
| `primary`, `on-primary` | Buttons, links, chosen controls, progress. Always white on it |
| `accent`, `on-accent` | Gold highlights: the open tab, counts, saved, a full stop, the line round a chosen chip, the tip of a progress bar. Forest green on it, never white |
| `gold-edge` | A gold line and soft gold light round the tap that moves things forward: Homie, Request, Post (`<Button variant="yes">`). One per screen, not on forms |
| `sage` | Shared traits, open tab in the sidebar |
| `logo` | The logo's own green, for "homie" on white. Nothing else |
| `danger` | Errors and steps that end something |
| `bg-match` | The match green, close to the logo green. Only `MatchScore` |

Contrast on our main pairs (AA needs 4.5, or 3 for large text and control outlines):

| Pair | Ratio |
| --- | --- |
| ink or primary on white | 15.30 |
| ink-soft on white, on surface-soft | 6.53, 5.88 |
| on-accent on accent | 8.82 |
| white on the match gradient, at its lightest | 4.74 |
| logo on white | 5.26 |
| line-strong on white | 3.79 |
| white on danger | 5.34 |
| gold on white | 1.73, fails: never for words or icons that carry meaning alone |

### Type

Outfit for headings and buttons, DM Sans for reading. The wordmark is Outfit 800, set tight.

| Class | Size / line | Use |
| --- | --- | --- |
| `text-hero` | 40 / 44 | One per screen at most |
| `text-display` | 32 / 38 | Onboarding headlines |
| `text-heading` | 24 / 30 | Page and section titles |
| `text-title` | 20 / 26 | Card titles |
| `text-lead` | 18 / 26 | Intro lines |
| `text-body` | 16 / 24 | Reading text, inputs |
| `text-small` | 14 / 20 | Supporting text |
| `text-caption` | 12 / 16 | Tab labels, stamps |

### Spacing

4, 8, 12, 16, 24, 32, 48. In Tailwind: `1 2 3 4 6 8 12`. The scale covers padding, margin and gaps.
Component sizes, such as a 56 px button, are separate. The page gutter is `--gutter`: 24, or 16
below 360 px.

### Shape and depth

- Radius: `field` 14 (text inputs, code boxes, inline errors), `control` 16 (tiles), `panel` 24 (groups, photos), `card` 32 (cards, sheets), and
  `full` (buttons, chips). Nested corners: a 32 card with 8 padding holds a 24 photo.
- Shadow: `sticker` (chips, small controls), `card` (cards), `float` (above content), `nav` (tab bar).
  One shadow per layer. No borders on things that already have a shadow.

### Motion

| Token | Time | Use |
| --- | --- | --- |
| `instant` | 100 ms | Pressed states |
| `fast` | 200 ms | Colour, toggles, small moves |
| `base` | 300 ms | Sheets, cards leaving |
| `slow` | 400 ms | Springs and celebrations |

Easing: `out` for arriving, `exit` for leaving, `spring` for playful moments, `glide` for a pill sliding in a
track (it passes its mark by about 1%, so it never leaves the track). `stagger` brings a screen's parts in
40 ms apart. Animate `transform` and
`opacity` only. Nothing loops except loading skeletons and
the gently floating chips on desktop Welcome. Everything respects reduced motion.
Start with CSS. Ask before adding an animation library.

### Homie Pulse

The launch animation: a logo arrives, its heart beats once, and that beat travels outward to other people.

| Step | What happens |
| --- | --- |
| 1 | Flat forest green, the same as the phone's own launch screen; the logo arrives from 70% |
| 2 | One beat to 105% and back, and three thin rings travel outward and are gone |
| 3 | The logo lifts 26 px and the wordmark comes up from behind an edge |
| 4 | Only the logo and wordmark on solid green, long enough to read |
| 5 | A white bloom opens and the green melts away. The page's own entrance plays now |

- Times are the `launch` tokens. The clock starts after the first green frame is on screen.
- The first launch on a device plays in full. After that the logo and name are there from the first frame, the heart beats once
  with its rings, and it is gone in about 1.5 seconds. Opening the app must feel quick. Any tap or key skips it.
- It leaves when the name has been readable and the app is ready, and after 7 seconds whatever happens (3 on later launches).
- Once per launch: not on page changes, tabs, reloads or a short time in the background.
- Reduced motion: the finished picture, gone as soon as the app is ready.
- The logo file is only faded, moved and scaled. The rings are separate layers behind it. The gold glow is left off the splash.
- Transform and opacity only. No blur, no loops, no video.

### Waiting

`ChaiWait` shows two line-drawn homies having chai while Homies, Rooms or Stories load. It fades in after 300 ms, so a quick load never
flashes it. It is the one drawing that may keep moving, because it leaves when the content arrives. When something couldn't
load, the same sketch sits still above the message. It is a line sketch only and never replaces the 3D characters.

### Breakpoints

`xs` 360, `sm` 640, `md` 768, `split` 900 (account screens become two columns), `lg` 1024, `xl` 1280, `3xl` 1920. At `lg` the tab bar becomes a sidebar and the
deck gains a details panel. Desktop is laid out on purpose, not a stretched phone.

## Techniques, and where each belongs

| Technique | Use it for | Not for |
| --- | --- | --- |
| Liquid glass (`glass`) | Controls floating over photos | Cards, forms, page sections |
| White pill with a gold line around the open tab's icon | The phone tab bar | Anything else |
| Soft glass (`glass-soft`) | Secondary buttons and segmented controls on white or mist | Anything over a photo, the main button, inputs, errors |
| Frosted pane (`glass-pane`, on `sidebar-glow`) | The desktop sidebar | Anything else |
| Glass sheet (`sheet-glass`, `<BottomSheet glass>`) | The install dialog, the filters and a room's details (Shrujal's choice). Choices inside turn to clear glass, and all words are dark | Forms and long reading |
| Soft bento | Compatibility summaries | Settings, lists |
| Clay | Supplied illustrations, celebrations | Buttons, inputs |
| Editorial minimalism | Welcome and onboarding | Dense lists |
| Layered depth | The swipe deck | Everything else |
| Tilted stickers | Welcome only | Account screens, cards and lists |

`glass` turns solid when someone asks for reduced transparency. It is 92% opaque so tab labels stay
readable (4.64) over a black photo. Don't lower it. `glass-soft` is 72% opaque with a hairline border, which is
only safe because it always sits on a light, plain background. It turns solid in the same way.

## Expressive and functional headings

| Kind | For | Look |
| --- | --- | --- |
| Expressive | Emotional moments: "Find your people.", "Welcome back.", "You're in.", "It's a match." | Ends in a gold full stop (`accent`) |
| Functional | Tasks: email codes, passwords, recovery, settings | One colour, no full stop, no decoration |

If a heading tells someone what to do, it is functional. `ScreenHeading` is functional unless it is given
`expressive`.

## Forms

The account screens set the pattern.

- Inputs and the main button are 56 px tall. A form is at most 440 px wide, with a heading of 32 to 36 px.
- Headings follow "Expressive and functional headings" above.
- Fields have a visible label and a leading icon. The main button is `raised`: solid forest green, a lit top edge, an
  arrow, and a small spring when released.
- Scenery sits in the space under the form, never behind text, and is left out on very short screens.
- A field keeps a line free for its message, so an error never pushes the form down.
- An error about one field sits under that field, and the cursor goes there. An error about the whole
  request sits under the button that caused it, so the button doesn't move. Both clear on typing.
- The tapped button shows it is working, then a tick, while the next page opens. Never wait for the tick.
- The dots and tick take the arrow's place, so they never move the button's label. A button that has to wait for another one fades to 45%.
- A focused field has a 2 px green edge and a soft green halo. The halo alone is too faint to count as focus.
- Desktop: artwork panel left, form right. The form starts at the same height on related screens.

## Interaction states

Every control has default, hover (mouse only), pressed, focus-visible, disabled and, where it waits
on something, loading.

- Feedback within 100 ms.
- Tap targets are at least 44 px. A smaller-looking control grows its touch area.
- Success appears only after the backend confirms it.
- Lists have skeletons shaped like their content, plus an empty state.

## Checks

| Command | What it does |
| --- | --- |
| `npm run check` | Tokens, design values, lint, types |
| `npm run screens -- /route` | Screenshots at 11 widths; finds sideways scroll, small targets, errors |
| `npm run test:flows` | Drives the main interactions (needs `npm run build && npm start`) |

Targets: Lighthouse 90 or more, layout shift near 0. Measured on 22 December 2026 against a local
production build with mock data: Homies and Stories both scored 97 for performance and 100 for
accessibility, best practices and SEO.
