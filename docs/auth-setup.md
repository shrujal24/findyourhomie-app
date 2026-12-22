# Setting up accounts

For Shrujal and Ajay. The code is ready; these are the steps outside it. Until step 5 is done, the
app runs as it does now and accounts stay closed.

Never paste a key or password in chat or in the repo.

## 1. Supabase project

1. Create a free project at supabase.com. Choose the Canada (Central) region.
2. Authentication > Sign In / Providers > Email: turn on **Confirm email**. Set the code length to
   6, its expiry to 600 seconds, and the minimum password length to 8.
3. Authentication > Rate Limits: turn on **Enable IP address forwarding**.
4. Authentication > URL Configuration:
   - Site URL: `https://findyourhomie-app.vercel.app` (change to the main domain at launch)
   - Redirect URLs: `https://findyourhomie-app.vercel.app/auth/callback`,
     `https://*-shrujal24.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`

## 2. Email sender

Needed before codes work. Supabase's own sender only writes to people on your team, and on new free
projects its emails can't be changed from a link to a code.

1. Pick a sending service that supports SMTP, and verify your domain with it. That adds DNS
   records, so it is Shrujal's step.
2. Enter its details in Supabase under Authentication > Emails > SMTP Settings. Leave the minimum
   interval per user at 60 seconds, because the app's resend timer matches it.

## 3. Email designs

In Authentication > Emails > Templates, paste in:

| Template | File | Subject |
| --- | --- | --- |
| Confirm sign up | `supabase/templates/confirm-sign-up.html` | Your findyourhomie code |
| Reset password | `supabase/templates/reset-password.html` | Reset your findyourhomie password |

## 4. Google

1. In Google Cloud, set up the consent screen and create an OAuth client of type "Web application".
2. Its authorized redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Enter the client ID and secret in Supabase under Sign In / Providers > Google.

## 5. Keys

From Supabase > Project Settings > API Keys, copy the values named in `.env.example` into:

- `.env.local` on your computer
- Vercel > Settings > Environment Variables, ticking **Preview only** for now. Add Production when
  accounts are approved to launch.

## 6. Check with the real project

`npm run test:auth` uses a stand-in for Supabase, so go through these once by hand:

- [ ] Sign up, get the code by email, and land in the app
- [ ] Sign up twice with the same unverified email and different passwords. The first password must not work
- [ ] Sign up with an email that already has an account
- [ ] A wrong code, and one older than 10 minutes
- [ ] Reset a password. Another signed-in device is signed out, within an hour at most
- [ ] Google on an iPhone, in Safari and from the home screen
- [ ] Google with an email that already has a password account
- [ ] Close the app for more than a week. Still signed in?

## How it works

| File | Job |
| --- | --- |
| `src/lib/auth/actions.ts` | Sign up, log in, codes, resets, Google and log out. Runs on our server |
| `src/lib/auth/problems.ts` | Every error and its wording |
| `src/lib/auth/validate.ts` | Rules for emails, passwords and codes |
| `src/lib/auth/use-auth-action.ts` | What screens use: loading, errors, success and the resend timer |
| `src/lib/auth/client.ts` | Connects to Supabase, for signing in only |
| `src/proxy.ts` | Renews the session before each page |
| `src/app/auth/callback/route.ts` | Where Google sends people back |
| `src/app/auth-bench/` | Plain test page, only with `AUTH_BENCH=1`. Delete once the real screens exist |

**Why our server signs people in, not the browser:** Safari deletes cookies made by page scripts after
seven days, which would log iPhone users out. Cookies from a server last over a year, and page scripts
can't read them.

**Not decided yet:**

- Whether sign-up asks for the password after the code. See `designs/02-account/spec.md`. Settle this
  before accounts open.
- Which pages need an account. Today everything stays open with sample data.
