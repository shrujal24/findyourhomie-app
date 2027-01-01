# findyourhomie — project brief for Claude

findyourhomie is a mobile-first web app (installable PWA) for finding rooms and compatible
roommates in Canada. It matches people on lifestyle and culture — food, languages, sleep,
cleanliness, budget — and launches first for the South Asian community (students and new grads),
starting in the Brampton / Mississauga / west Toronto area.

Builders: Shrujal and Ajay (both .NET developers, new to Next.js). Explain non-obvious
Next.js / React / Supabase patterns briefly in PR descriptions or comments when you introduce them.

Read before building any screen:

- `docs/blueprint.md`: every page and feature.
- `design-system/DESIGN_SYSTEM.md`: Homie UI, the rules for how things look and move.
- `design-system/BRAND_GUIDELINES.md`: logo, colour, characters, voice.
- `design-system/COMPONENTS.md`: what already exists. Reuse it before making anything new.
- `designs/README.md` and the screen's own folder in `designs/`: the approved mockup, spec and assets.

## Top priorities (most important rule in this file)

1. **User experience comes first. Zero glitches.** Every tap responds instantly, nothing jumps,
   flickers, double-fires or breaks. No layout shift while loading, no dead buttons, no lost input,
   no confusing states. A screen is not done until it works smoothly on a real phone.
2. **User interface comes second, and it must be best in class.** The best designs and the best
   animations: polished, delightful, consistent, so people want to come back.

What this means in practice:

- Test every change on a phone-sized viewport (and ideally a real phone) before calling it done.
- Every action shows feedback within 100 ms (pressed state, optimistic update, skeleton or toast).
- Animations are smooth (60 fps, transform and opacity only), purposeful and short (150–400 ms),
  with spring easing for playful moments; respect `prefers-reduced-motion`.
- Handle every state for every screen: loading, empty, error, offline, slow network, success.
- Reserve space for images and async content so nothing shifts (CLS near 0).
- Gestures (swipe, pull to refresh, bottom sheets) feel native: follow the finger, snap cleanly,
  never get stuck.
- Never trade UX for a shortcut. If something can't be done smoothly yet, say so instead of
  shipping a glitchy version.

## Design philosophy: Homie UI (permanent)

People first, properties second. Whitespace is intentional. Priority order when anything conflicts:
UX, accessibility, performance, responsiveness and reliability first; decoration last.

**The hybrid direction (December 2026, recoloured to forest green and gold on December 30).** One soothing, premium Gen Z lifestyle brand, never a SaaS
dashboard. Roughly 60% editorial minimalism, 15% selective glass, 15% organic and clay shapes, 10%
expressive motion. This is a creative balance, not a measure of screen area.

- **Glass is selective.** Only on secondary buttons, segmented controls and floating elements. Page
  backgrounds, forms, inputs, errors and the main button are always solid. No full-page glass.
- **Text and icons on forest green are always white. On gold they are forest green.**
- **Gold edge** (`gold-edge`) goes round Homie, Request and Post, and nothing else on the same screen competes with it.
- **No match sticker on cards** (Shrujal's choice). The score shows on a full profile only, white on its own green
  (`bg-match`), which nothing else may use.
- **Account screens follow V5** (`designs/02-account/FYH-auth-v5/`): soft green and gold corners, straight chips,
  solid labelled fields, a solid forest green button and the skyline under the form.
- **Organic, not boxy.** Soft hand-cut edges and generous space instead of cards around everything.
- **Motion is short and ends.** Nothing keeps moving on a form.
- **Gold full stop: emotional headings only,** such as "Find your people.", "Welcome back.", "You're in." and
  "It's a match." Functional headings (codes, passwords, recovery, settings) are one colour with no
  decorative punctuation.
- **Homie Pulse is our signature moment.** It plays at launch, and may be reused for a match, an accepted
  request and finishing onboarding. Nowhere else, and never on a loop. The first launch on a phone takes about 5 seconds, so the
  name can be read. Later launches show the logo and name at once, beat once and are gone in about 1.5 seconds. Any tap skips it. Rules in `design-system/DESIGN_SYSTEM.md`.
- **Keep the brand's personality.** The skyline, lifestyle chips, original logo, brand colours, selective
  glass, organic shapes and fluid motion are approved. Never remove one because a design checker calls it
  decorative.

Three tiers, chosen per screen (details in `design-system/DESIGN_SYSTEM.md`):

| Tier | Screens | Style |
| --- | --- | --- |
| Functional | Accounts, forms, onboarding questions, chat, settings, lists, posting a room | Editorial minimalism: generous space, expressive headings, solid forms, soft glass on secondary controls only |
| Discovery | Homies and Rooms decks, profiles, listing details, map | Selective liquid glass, layered depth, real profile photos, subtle motion |
| Emotional | Welcome, match, request accepted, listing filled, empty and success states | Premium 3D characters, claymorphism, playful lifestyle stickers, delightful animation |

- Palette everywhere: forest green #052B20, golden yellow #FFB800, white (plus mist #EDF5F0 and sage #CBDED3).
- "People who live like you do" is the line under the logo: wherever the full logo shows, the splash too. In the
  app it is live text (`Tagline` in `logo.tsx`); outside it, use the `logo-*-tagline*` files in `public/brand/`. Not beside the round mark alone.
- "Good rooms. Better roommates." is the headline on the website, the welcome screen and
  marketing. Functional screens use clear, context-specific headings instead.
- Avoid excess: no extra cards, stickers, shadows, gradients, glass or decoration that doesn't help
  the user. If in doubt, leave it out.

## How we work

- **Onboarding (`designs/04-onboarding/`): Claude designs it too,** in working code on a preview, and Shrujal approves it there
  before it goes any further. ChatGPT supplies 3D artwork only.
- **ChatGPT designs, Claude builds.** Shrujal approves a mockup, then hands it over as a folder in
  `designs/` (approved mockup, individual visual assets, screen handoff notes). That package is the
  source of truth for the screen's look. Build only screens whose `spec.md` says `Status: approved`,
  one at a time, with visual approval and testing before anything is deployed to production.
- **When a handoff conflicts with the system,** brand tokens, accessibility (contrast, tap size) and
  existing functionality win. Match the mockup as closely as those allow and report the difference.
- **The approved mockup is the target.** Match its layout, hierarchy, type and colour closely, using
  real responsive components. Never use the mockup itself as a background image. Images in
  `design/inspiration/` are still mood references only.
- **Missing artwork is reported, not replaced.** Never stand in for the 3D characters with CSS, SVG or
  generated shapes. Leave the space, and list the missing file in the hand-back.
- **Design values come from tokens.** Edit `design-system/design-tokens.json`, then run
  `npm run tokens`. Never type a hex colour, off-scale spacing or a raw duration into a component.
- **Mock data first.** Wire up the backend only after a screen's design is approved. Never present
  mock people, rooms or numbers as real.
- **Living style guide** at `/styleguide` shows every shared component and state. Add each new
  component there and to `COMPONENTS.md`.

### For each screen

1. Read the files above, then the screen's mockup, spec and assets. Raise conflicts before building.
2. Branch from the main branch, one branch per screen or related group.
3. Build with existing components and architecture. Keep existing features working.
4. Run `npm run screens -- <route>` and compare the 390 px shot with the mockup. Fix, then repeat
   at least once.
5. Run `npm run check`, `npm run build` and `npm run test:flows`. Add a flow for new behaviour.
6. Push the branch for a Vercel preview. Report what differs from the mockup, what is missing and
   what to check on a phone.
7. Wait for Shrujal's approval before merging or releasing to production.

## Design and writing tools (skills in `.claude/skills`)

Each tool has one job. Homie UI, the brand tokens and the approved mockups always win over any tool's own taste.
These skills are quality control, not rules: fix real problems they find (access, consistency, speed), and
report the rest.

| Tool | Use it for | Never |
| --- | --- | --- |
| **Hallmark** | `hallmark audit <route or file>` after building each screen, to catch generic AI-looking patterns. Fix what fits Homie UI, report the rest. | Build, redesign or re-theme screens. Its themes, fonts and colours are not ours. Don't run its install or hook scripts, or its image generator. |
| **Hairline** (`hairline-create`, `hairline-adopt`) | Small isometric line animations in empty states, "how it works" icons and desktop-only accents on the landing page. On touch screens give them a tap or a gentle loop, since there is no hover. Respect reduced motion. | Replace the 3D homie characters, or add motion to functional screens (forms, chat, settings). |
| **Unslop** | A review pass on all user-facing English copy: buttons, onboarding, errors, emails, store text. Plain, warm, short. | Rewrite copy Shrujal wrote or approved without asking. |
| **Astryx** | Not used. We keep our own Tailwind-based Homie UI. | Install it or import its packages. |

## Stack

- Next.js (latest, App Router) + TypeScript (strict) + Tailwind CSS
- Supabase: auth, Postgres, storage (photos), realtime (chat). Row Level Security on every table.
- Hosting: Vercel. During development the app runs on its Vercel preview URL. At launch it
  takes over the main domain `findyourhomie.app` (www redirects to it), and the current
  coming-soon page (separate repo, do not touch) is retired. The logged-out home page of this
  app becomes the new landing page and must keep the waitlist's look and SEO basics.
- PWA: web app manifest (`categories: ["lifestyle", "social"]`), service worker for offline
  shell, guided "Add to Home Screen" sheet for iPhone, native install prompt on Android.
- Keep dependencies few and free. Ask before adding a paid service or a large library.

## Brand

| Token | Hex | Use |
| --- | --- | --- |
| forest | #052B20 | Primary actions, links, headings, text, splash |
| gold | #FFB800 | Highlights: open tab, chosen chips, counts, saved, the edge of Homie / Request / Post, glass rims |
| white | #FFFFFF | App background, cards, inputs, text on green |
| mist | #EDF5F0 | Chosen tiles, quiet fills |
| sage | #CBDED3 | Borders, tracks |

- Fonts: Outfit (headings, buttons), DM Sans (body). The wordmark is Outfit 800.
- Wordmark: "findyour" white + "homie" gold on forest green; the logo's green (#007D38) + gold on white (Shrujal, January 1). Logo files in `public/brand/`. Never redraw the logo.
- Personality: warm, playful, trustworthy, and calm. People first, rooms second. Generous space, few
  elements, nothing added just to fill a gap. Celebrate matches (confetti) but never feel like a dating app.
- Copy: short, friendly, plain English. Use "homie" sparingly and naturally.

## Mobile-first rules

- Design at 390 x 844 first, then check 320, 375, 430, 768, 1024, 1440. No horizontal scroll ever.
- Five-tab bottom bar on phones (Homies, Rooms, Chats, Likes, Me; Stories opens from Me); left sidebar from 1024 px up.
- Tap targets at least 44 px; primary actions within thumb reach at the bottom of the screen.
- Respect safe areas (`env(safe-area-inset-*)`) and the iPhone home indicator.
- Bottom sheets on phones, dialogs or side panels on desktop.
- Skeleton loaders instead of spinners on main pages. Every list has an empty state.
- Support `prefers-reduced-motion` and dark mode later (build tokens so it is easy to add).
- Accessibility: real buttons and labels, visible focus, colour contrast AA.

## Product rules to keep in mind

- Homies and Rooms are both swipeable. A right swipe on a room sends a room request to the
  owner with the seeker's profile; the owner has 48 hours to accept, or it closes as a pass.
- Chat opens only after a mutual match or an accepted room request.
- Exact address and phone stay private until the user shares them.
- Whole-unit landlord listings must not filter tenants by grounds protected under human rights
  law. Caste and religion are never filters.
- Never show success to the user unless the backend confirms it.

## Never

- Commit secrets. Keys go in `.env.local` (git-ignored) and Vercel environment variables.
- Print a secret's value in a report, log, test or chat. Say whether it is there, and where.
- Give `SUPABASE_SECRET_KEY`, `GOOGLE_CLIENT_SECRET` or `PUSH_PRIVATE_KEY` a `NEXT_PUBLIC_` name, or read them anywhere but `src/lib/auth/config.ts`.
- Touch the landing-page repo or its Google Apps Script waitlist from here.
- Change DNS or the domain settings in Vercel; Shrujal does the domain switch at launch.
