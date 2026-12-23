# FYH — Final authentication handoff

This document supersedes all previous authentication visual directions, including Homie Glass and the full-glass desktop mockup. Existing security specifications and approved welcome screen remain in force. Work on screen-02-account; do not merge or release without approval.

## Design direction
People first. Properties second. Minimal by default, playful by purpose. Soothing Gen Z lifestyle brand, not a SaaS dashboard. Approximate creative balance: 60% editorial minimalism, 15% selective glass, 15% organic/clay design, 10% expressive motion. These are not literal screen-area quotas.

Use original h-house/coral-heart logo, existing Outfit and DM Sans typography, cream #FFF8EE, teal #007C7C, coral #FF6B5B, deep teal #064B4D, sage #DCEEE8, muted teal #A4D4CF. Use darker accessible coral for text as needed. No neon, full-page glass, dark aurora gradients or heavy blur. Main canvas, forms, inputs, errors and primary CTA remain solid. Glass only on selected secondary controls (Google button, signup/login segmented indicator, occasional floating chips or navigation). Use official Google branding. No fake navigation or decorative clutter.

## Layout
Mobile reference 390×844: 24px horizontal padding, original logo, segmented switch on signup/login only, expressive 32–36px heading, 16px body, 56px inputs and primary buttons, 14px input radius, 28px button radius. Form is primary; no large artwork on mobile. Use natural scrolling and keyboard-safe layout, no fixed-height spacers. Desktop reference 1440×900: asymmetric split, soft sage editorial artwork panel on left, solid cream form area on right, form width 400–440px. Reuse existing three friends and skyline if appropriate; no new images required. Keep brand artwork secondary to form. At tablet widths adapt or stack; avoid overflow. Use existing assets from repository, not generated mockup crops.

## Screen specifications
- /sign-up: heading “Find your people.” Supporting copy “A better roommate experience starts here.” Google button, divider, labeled email field, solid teal Continue button, Terms and Privacy links, Log in switch. No password yet.
- /verify-email: “Check your email.” Show submitted address, six-digit code input (paste and OTP autofill supported), Verify code, resend timer, change email. Neutral help: “No code? Check spam. If you already have an account, log in or reset your password.” Never disclose registration status.
- Create password: after verified email ownership only; use existing secure route or verified step. Heading “Make it yours.” Password field with show/hide, actual backend password rules, Create account. Success routes to onboarding, not an incomplete account bypass.
- /log-in: “Welcome back.” Google, email, password with visibility toggle, Forgot password, Log in, signup switch. Generic invalid credentials message.
- /forgot-password: “Reset your password.” Email, Send code, back to login. Identical response whether account exists or not.
- /reset-password: sequential steps on same route: six-digit recovery code, then new password with visibility and rules. No simultaneous code/password fields. Successful reset follows approved secure session policy and routes appropriately.
- All screens: button-specific loading, inline accessible errors, offline/server failure, retry, Google cancellation/failure. Code errors combine wrong/expired; handle rate limits, resend cooldown, too many attempts and restart after timeout. Success feedback with brief checkmark; no forced delay.

## Motion
Use CSS or existing Motion dependency. Shared panel transitions 250–350ms, sliding segmented indicator 300ms, entrance 350–450ms, input focus 180ms, button press 120–150ms, success check 400ms. Prefer transform/opacity, avoid animating blur or layout dimensions. No perpetual motion needed on auth. Respect reduced motion. Preserve focus, keyboard operation and screen reader announcements; transitions must not reset form values or submit twice.

## Security and integration
Google and email only; no SMS or Apple. Email → six-digit code → password → onboarding. Verify ownership server-side before password creation; review account pre-hijacking, existing accounts, replay, rate limiting and incomplete sessions. Recovery code must authorize password change server-side. Never expose account existence, secrets or tokens. Use existing Supabase architecture and approved session handling; do not promise indefinite Safari persistence. Preserve all existing auth tests. Real Supabase, email delivery, Google OAuth and Terms/Privacy pages are still launch prerequisites. Do not enable accounts until verified.

## Implementation and QA
Read existing CLAUDE.md, auth brief, docs/auth-setup.md and src/lib/auth/problems.ts. Reconcile with this handoff; this file wins only on visual direction and approved password-after-code flow. CSS is illustrative, adapt to existing components and tokens. Test mobile 320/390/440, tablet 768/1024, desktop 1280/1440/1920; Chrome and Safari, real iPhone, keyboard, password managers, OTP autofill, reduced motion, contrast, focus and touch targets. Run production build and all auth/security tests. Verify real integrations separately from mocks. Provide screenshots of each screen and error state, motion recordings, test results and preview URL. Do not merge or deploy production until approved.
