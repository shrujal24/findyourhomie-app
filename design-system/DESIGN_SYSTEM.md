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

- Teal #007C7C, coral #FF6B5B and cream #FFF8EE are the brand palette everywhere.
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
| `surface`, `surface-soft`, `surface-warm` | Cards; quiet fills; quotes and warm highlights |
| `ink`, `ink-soft` | Text; supporting text |
| `line`, `line-strong` | Dividers; input borders |
| `primary`, `on-primary` | Buttons, links, active states |
| `accent` | Hearts, dots and highlights with nothing written on them |
| `accent-fill`, `on-accent` | Coral with a label or icon on it: the post button, counts. Always bold white |
| `accent-text` | Large coral headlines on cream (3.18). Never small text |
| `mint` | Shared traits, active tab |
| `sage` | Soft sage #DCEEE8, a calm fill for hero areas |
| `danger` | Errors and destructive actions |

Contrast on our main pairs (AA needs 4.5, or 3 for large text):

| Pair | Ratio |
| --- | --- |
| ink on canvas | 9.39 |
| ink-soft on canvas | 5.24 |
| primary on canvas | 4.77 |
| on-primary on primary | 5.03 |
| on-accent on accent-fill | 3.35, below AA for small text |
| white on coral | 2.80, fails |
| cream on coral | 2.65, fails |

Text and icons on coral are white, chosen by Shrujal for the whole app. Always use `accent-fill`, never plain
coral, and a bold weight. At 3.35 it is below AA for small text, so keep it to short labels and counts that are
also clear from their place or icon. Never put sentences on coral.

### Type

Outfit for headings and buttons, DM Sans for reading, Nunito 900 for the wordmark only.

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

| Time | What happens |
| --- | --- |
| 0 to 300 ms | Flat teal, a soft mint light, the logo from 70% |
| 300 to 800 ms | One beat to 105% and back, with coral warmth behind the logo |
| 550 to 1770 ms | Three glass rings, 160 ms apart, out to three times the logo |
| 1050 to 1700 ms | Logo lifts 26 px, wordmark comes up from behind an edge, two glass waves rise |
| 1700 to 2700 ms | Everything holds still for about a second, so the name can be read |
| 2700 to 3200 ms | A cream bloom opens and the teal melts away. The page's own entrance plays now |

- Times are the `launch` tokens. The clock starts after the first teal frame is on screen.
- The first launch on a device plays in full. Later ones run at 80% of the time. Any tap or key skips it.
- It leaves when the name has been readable and the app is ready, and after 5 seconds whatever happens.
- Once per launch: not on page changes, tabs, reloads or a short time in the background.
- Reduced motion: the finished picture, gone as soon as the app is ready.
- The logo file is only faded, moved and scaled. The glow and rings are separate layers behind it.
- Transform and opacity only. No blur, no loops, no video.

### Breakpoints

`xs` 360, `sm` 640, `md` 768, `split` 900 (account screens become two columns), `lg` 1024, `xl` 1280, `3xl` 1920. At `lg` the tab bar becomes a sidebar and the
deck gains a details panel. Desktop is laid out on purpose, not a stretched phone.

## Techniques, and where each belongs

| Technique | Use it for | Not for |
| --- | --- | --- |
| Liquid glass (`glass`) | Controls floating over photos | Cards, forms, page sections |
| Teal glass (`glass-teal`, `glass-drop` for the chosen tab) | The phone tab bar, with white icons and labels | Anything else |
| Soft glass (`glass-soft`) | Secondary buttons and segmented controls on cream or sage | Anything over a photo, the main button, inputs, errors |
| Frosted pane (`glass-pane`, on `sidebar-glow`) | The desktop sidebar | Anything else |
| Glass sheet (`sheet-glass`, `<BottomSheet glass>`) | The install dialog, the filters and a room's details (Shrujal's choice). Choices inside turn to clear glass, and all words are dark | Forms and long reading |
| Coral glass (`glass-coral`) | The chosen side of the Sign up / Log in switch, with bold white text (3.35, see Colour) | Anything else |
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
| Expressive | Emotional moments: "Find your people.", "Welcome back.", "You're in.", "It's a match." | Ends in a coral full stop (`accent-text`) |
| Functional | Tasks: email codes, passwords, recovery, settings | One colour, no full stop, no decoration |

If a heading tells someone what to do, it is functional. `ScreenHeading` is functional unless it is given
`expressive`.

## Forms

The account screens set the pattern.

- Inputs and the main button are 56 px tall. A form is at most 440 px wide, with a heading of 32 to 36 px.
- Headings follow "Expressive and functional headings" above.
- Fields have a visible label and a leading icon. The main button is `raised`: solid teal, a lit top edge, an
  arrow, and a small spring when released.
- Scenery sits in the space under the form, never behind text, and is left out on very short screens.
- A field keeps a line free for its message, so an error never pushes the form down.
- An error about one field sits under that field, and the cursor goes there. An error about the whole
  request sits under the button that caused it, so the button doesn't move. Both clear on typing.
- The tapped button shows it is working, then a tick, while the next page opens. Never wait for the tick.
- The dots and tick take the arrow's place, so they never move the button's label. A button that has to wait for another one fades to 45%.
- A focused field has a 2 px teal edge and a soft mint halo. The halo alone is too faint to count as focus.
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
