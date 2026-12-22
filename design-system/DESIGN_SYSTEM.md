# Homie UI

How findyourhomie looks, moves and behaves. People first, properties second. Elegance through
simplicity.

See it live at `/styleguide`. Values live in [design-tokens.json](design-tokens.json).

## Philosophy: three tiers

Every screen belongs to one tier. Pick it before designing or building, and note it in the screen's
`spec.md`.

| Tier | Screens | Look and feel | Allowed techniques |
| --- | --- | --- | --- |
| Functional | Sign-up, onboarding questions, chat, settings, lists, post a room, filters | Premium minimalism: generous breathing space, clean typography, intuitive interactions | Solid surfaces, minimal shadow, no stickers, no glass |
| Discovery | Homies and Rooms decks, profiles, listing details, map | Real profile photography, layered depth, subtle motion | Selective liquid glass over photos, layered depth, soft bento for compatibility |
| Emotional | Welcome, it's a match, request accepted, listing filled, empty, success and error states | Warmth and delight | Premium 3D characters, claymorphism, playful lifestyle stickers, celebration animation |

Rules that hold in every tier:

- Teal #007C7C, coral #FF6B5B and cream #FFF8EE are the brand palette everywhere.
- Whitespace is intentional. Avoid excessive cards, stickers, shadows, gradients, glass effects and
  decorative elements. Add decoration only when it helps someone understand or enjoy the moment.
- UX, accessibility, performance, responsiveness and reliability outrank decoration. If an effect
  costs smoothness or readability, drop it.
- The tagline "Good rooms. Better roommates." appears on the welcome screen (and the website and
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
| `accent`, `on-accent` | Matches, hearts, new counts, the post button |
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
| on-accent on accent | 5.42 |
| white on coral | 2.80, fails |
| cream on coral | 2.65, fails |

Text on coral is dark ink. White or cream on coral fails even at large sizes.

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

- Radius: `control` 16 (inputs, tiles), `panel` 24 (groups, photos), `card` 32 (cards, sheets), and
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

Easing: `out` for arriving, `exit` for leaving, `spring` for playful moments. Animate `transform` and
`opacity` only. Nothing loops except loading skeletons and
the gently floating chips on desktop Welcome. Everything respects reduced motion.
Start with CSS. Ask before adding an animation library.

### Breakpoints

`xs` 360, `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `3xl` 1920. At `lg` the tab bar becomes a sidebar and the
deck gains a details panel. Desktop is laid out on purpose, not a stretched phone.

## Techniques, and where each belongs

| Technique | Use it for | Not for |
| --- | --- | --- |
| Liquid glass (`glass`) | The tab bar, controls floating over photos | Cards, forms, page sections |
| Soft bento | Compatibility summaries | Settings, lists |
| Clay | Supplied illustrations, celebrations | Buttons, inputs |
| Editorial minimalism | Welcome and onboarding | Dense lists |
| Layered depth | The swipe deck | Everything else |
| Tilted stickers | Hero moments, if the mockup shows them | Cards and lists |

`glass` turns solid when someone asks for reduced transparency. It is 92% opaque so tab labels stay
readable (4.64) over a black photo. Don't lower it.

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
| `npm run screens -- /route` | Screenshots at 7 widths; finds sideways scroll, small targets, errors |
| `npm run test:flows` | Drives the main interactions (needs `npm run build && npm start`) |

Targets: Lighthouse 90 or more, layout shift near 0. Measured on 22 December 2026 against a local
production build with mock data: Homies and Stories both scored 97 for performance and 100 for
accessibility, best practices and SEO.
