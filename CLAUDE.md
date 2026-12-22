# findyourhomie — project brief for Claude

findyourhomie is a mobile-first web app (installable PWA) for finding rooms and compatible
roommates in Canada. It matches people on lifestyle and culture — food, languages, sleep,
cleanliness, budget — and launches first for the South Asian community (students and new grads),
starting in the Brampton / Mississauga / west Toronto area.

Builders: Shrujal and Ajay (both .NET developers, new to Next.js). Explain non-obvious
Next.js / React / Supabase patterns briefly in PR descriptions or comments when you introduce them.

The full page-by-page spec lives in `docs/blueprint.md`. Read it before building any screen.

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

## How we work

- **Claude designs the UI.** Shrujal describes what he wants and may drop inspiration images
  (often generated with ChatGPT) in `design/inspiration/`. Treat those as mood references only:
  borrow vibe, layout ideas and energy, never copy them pixel for pixel, and keep everything in
  our brand system below.
- **Design in code.** Every screen is built as a real page with mock data first, so it can be
  reviewed on a phone. Wire up the backend only after a screen's design is approved.
- **Living style guide** at `/styleguide` shows every shared component and state. Add each new
  component there.
- Build one screen or feature per branch, keep commits small, and describe what to check on a phone.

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
| teal | #007C7C | Primary actions, links, active tab |
| deep teal | #064B4D | Headings, body text on cream |
| coral | #FF6B5B | Accent, highlights, hearts, matches |
| cream | #FFF8EE | App background |
| muted teal | #A4D4CF | Soft fills, blobs, chips |
| white | #FFFFFF | Cards, inputs |

- Fonts: Outfit (headings, buttons), DM Sans (body), Nunito 900 (wordmark only).
- Wordmark: "findyour" in teal + "homie" in coral. Logo files in `public/brand/`. Never redraw the logo.
- Personality: warm, playful, trustworthy. Sticker-style lifestyle chips, soft shadows, rounded
  shapes, friendly homie illustrations. Celebrate matches (confetti) but never feel like a dating app.
- Copy: short, friendly, plain English. Use "homie" sparingly and naturally.

## Mobile-first rules

- Design at 390 px wide first, then check 320, 375, 430, 768, 1024, 1440. No horizontal scroll ever.
- Five-tab bottom bar on phones (Homies, Rooms, Chats, Stories, Me); left sidebar from 1024 px up.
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
- Touch the landing-page repo or its Google Apps Script waitlist from here.
- Change DNS or the domain settings in Vercel; Shrujal does the domain switch at launch.
