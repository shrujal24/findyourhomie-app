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
| Change email address | `supabase/templates/change-email.html` | Your code to change your email |

Keep **Secure email change** on (Sign In / Providers > Email). It sends one code to the new address and one to the
current one, and Settings asks for both. Checked against the real project on 31 December 2026.

## 4. Google

1. In Google Cloud, set up the consent screen and create an OAuth client of type "Web application".
2. Its authorized redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Enter the client ID and secret in Supabase under Sign In / Providers > Google. Leave "Skip nonce checks" off.

**Show our own address on Google's screen.** Without this step sign-in still works, but Google says "to continue
to <project-ref>.supabase.co".

1. In Google Cloud, open the same OAuth client and **add** these redirect URIs. Keep the Supabase one.
   - `https://findyourhomie-app-git-screen-02-account-shrujal24.vercel.app/auth/callback/google`
   - `https://findyourhomie-app-git-screen-03-splash-shrujal24.vercel.app/auth/callback/google`
   - `https://findyourhomie-app-git-preview-shrujal24.vercel.app/auth/callback/google` (the `preview` branch: always the latest work)
   - `http://localhost:3000/auth/callback/google`
   - At launch: `https://findyourhomie.app/auth/callback/google`
2. Put that client's ID and secret in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, in `.env.local` and in Vercel
   (Preview). Google may not show an old secret again. If so, add a new one, and use it in Supabase as well.
3. Redeploy the preview. Do step 1 first: once the keys are live, an address missing from the list makes Google
   show `redirect_uri_mismatch`.

Each branch has its own preview address, so a new branch needs its own line in step 1. To go back to the old way,
remove the two keys and redeploy.

**Show the name "findyourhomie" and the logo** instead of an address: Google has to verify the brand first, under
Google Auth Platform > Branding. It needs a home page and a privacy policy on `findyourhomie.app`, so do it at launch.

## 5. Keys

From Supabase > Project Settings > API Keys, copy the values named in `.env.example` into:

- `.env.local` on your computer
- Vercel > Settings > Environment Variables, ticking **Preview only** for now. Add Production when
  accounts are approved to launch.

**The Google secret is server only too.** The same file reads it and the same test guards it.

**The secret key is server only.** It skips every database rule, so treat it like a master password. Only
`src/lib/auth/config.ts` reads it, that file can't be imported by browser code, and `npm run test:auth` fails
if the key ever reaches the browser or the log.

**Replacing it:** create a new secret key in Supabase, put it in `.env.local` and Vercel (Preview), redeploy
the preview because Vercel only uses new values in new deployments, check that log in works, then delete
the old key in Supabase. Until it is deleted, the old key still works.

## 6. Check with the real project

`npm run test:auth` uses a stand-in for Supabase. These were checked against the real project on
22 December 2026, on a computer, with codes read through Supabase's admin API instead of an inbox:

- [x] Sign up, enter the code, choose a password, and land on onboarding
- [x] Enter the code, then close the page before choosing a password. Not signed in
- [x] After that, "Forgot password" finishes the account
- [x] Sign up with an email that already has an account. Same screen, no new code, account unchanged
- [x] A wrong code, and one older than 10 minutes
- [x] Reset a password. The old one stops working and another device can't renew its session

Still to do by hand, because they need a real inbox, phone or Google account:

- [ ] Sign up with a real inbox. The email has a six-digit code, not a link, and that code works
- [ ] Reset a password with a real inbox, the same way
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
| `src/lib/auth/google.ts`, `src/app/auth/callback/google/route.ts` | Google sign-in through our own address |
| `src/app/auth/callback/route.ts` | The way back when the Google keys aren't set, through Supabase's address |
| `src/components/account/` | The screens themselves |
| `src/app/account-preview/` | Every screen and state with sample answers, for design approval. Only on Vercel previews, or locally with `ACCOUNT_PREVIEW=1`. Delete once approved |

**Why the password comes after the code:** if a stranger signs up first with your email, Supabase keeps the
stranger's password. So we give Supabase a random password nobody sees, and people choose their own once
the code proves the email is theirs.

**Unfinished accounts are not signed in.** After the code, the session waits in a separate cookie for up to
15 minutes. Only setting a password turns it into a real one. Resetting a password works the same way, so
being signed in on a borrowed phone isn't enough to change the password.

**Why our server signs people in, not the browser:** Safari deletes cookies made by page scripts after
seven days, which would log iPhone users out. Cookies from a server last over a year, and page scripts
can't read them.

**New tables aren't reachable by default.** This project doesn't give new tables Data API access, so each
migration grants it per table, along with turning on Row Level Security and adding policies.

**Not decided yet:**

- Which pages need an account. Today everything stays open with sample data.
- How new Google accounts reach onboarding. They go to Homies for now, until all of onboarding is built
  yet to remember who has finished it.
- Whether to add a "prove you're human" check. Supabase supports one, and it slows down code guessing.

**A known limit:** the screens and messages never reveal who has an account, but Supabase can answer a little
faster when it sends no email. Measure this on the real project before launch.

## Onboarding answers

Answers are saved in the `profiles` table. Create it once per Supabase project: SQL Editor, paste
`supabase/migrations/20261222230000_profiles.sql`, Run. Then run the newer
files in that folder the same way, oldest first. Until then the questions can't load, and say so. People can
only read and change their own row, and it is deleted with their account.

## Who sees what in Homies

Signed-in people see each other's first name, age, main photo, areas, budget, move-in date and lifestyle answers.
Those come from two database functions, `homies` and `my_matches` (in `20261226100000_matches_and_chat.sql`). Gender comes
with them for the filter, isn't shown on profiles, and "Prefer not to say" is never sent. Date of birth, commute,
workplace and room details are never sent. Extra photos and the lines about someone go only to the full profile. Don't add a column to them without Shrujal's approval.

- In the deck: anyone looking for a home who has given a name, date of birth and at least one area.
- "Found my homie" on the Me page takes someone out, and closes their photo to others.
- Deal-breakers hide people; everything else only ranks (`src/lib/matching.ts`). "Same-gender home" is applied
  inside the database, both ways.
- `SAMPLE_HOMIES=on` in Vercel brings back made-up people, rooms, chats and stories, each tagged "Sample". People keep the deck at 100 until enough real ones join. They live in
  `src/lib/sample-homies.ts`, never in the database. Real people come first, and each takes a sample's place.
- Visitors start at Welcome: the five tabs send them there, and `/me/…` or `/chats/…` to Log in (`src/proxy.ts`).
  Shared rooms (`/r/…`) and stories (`/s/…`) do too, and open right after they log in or finish onboarding.
  Only Help, the legal pages and the account screens open for everyone. Without Supabase keys the app runs on samples.

## Swipes, matches and chat

Run `supabase/migrations/20261226100000_matches_and_chat.sql` like the others. Its tables can't be read or written
directly by anyone, not even for their own rows: every action goes through a function that checks who is asking.

- Nobody is ever told that someone picked them. A match appears only when both have.
- Only the two people in an open match can read or write its chat, or open its photos. Unmatching or blocking ends
  it for both, for good. Neither is told who did it.
- The browser never gets a session it could use to reach Supabase, so there is no live connection. An open chat asks
  our server for news every 3 seconds, the Chats tab every 6 and the other tabs every 15, and only while on screen.
- **Reports** are in the admin area. Check it often. Nothing alerts you yet.
- People unblock from Settings. The match stays ended.
- Deleting an account deletes its swipes, matches and messages. Reports about it stay. Their
  photos go too.

## Rooms, requests, stories and the admin area

Run `supabase/migrations/20261227100000_rooms_and_the_rest.sql` like the others. As with chat, everything goes through
functions that check who is asking. Owners can read and change only their own listings.

- **Exact addresses are never asked for.** The form refuses phone numbers and emails in a listing's public words.
- **Whole apartments and houses** never say anything about people, and their requests hide the seeker's age, food,
  languages and lifestyle. The database enforces it. Have a lawyer check this before launch.
- A request closes after 48 hours. One person can send 15 a day, and ask about the same room again after 30 days.
- **More photos and the lines about someone** are sent only when a signed-in person opens the full profile.
- A story that names a homie stays hidden until they agree.
- **Admins:** in the SQL Editor, run this once for each admin, with their login email. Never put the email in this repo.
  `insert into public.admins select id from auth.users where email = 'THEIR EMAIL';`
  The admin area is then at `/admin`, and under Settings. It holds reports, help messages, people, listings and stories.
  An admin can read a chat only when it was reported. Nothing alerts you to a new report yet.
- **Deleting an account** deletes the person, their rooms, stories, chats and every photo.
- **Closing the app for repairs:** set `MAINTENANCE=on` in Vercel and redeploy. Remove it and redeploy to open again.

These rules have browser tests that run on the real database scripts, without Supabase: `npm i --no-save @electric-sql/pglite`,
then `npm run build` and `npm run test:rooms`.

## Phone notifications

1. Paste `supabase/migrations/20261230100000_phone_notifications.sql` into Supabase, SQL Editor, and run it.
2. Run `npm run push:key`. It adds `PUSH_PRIVATE_KEY` to `.env.local` and never prints it.
3. Copy that value into Vercel, Environment Variables, as `PUSH_PRIVATE_KEY`, marked Sensitive, then redeploy.
   Until it is there, the app doesn't offer notifications.

Keep the same key. A new one turns notifications off for everyone until they next open the app. iPhones allow
notifications only when the app was added to the home screen and opened from there.

## Going live on findyourhomie.app

Production is the `foundation` branch. In this order, so nobody meets a half-working sign-in:

1. **Google Cloud**, the same OAuth client: add `https://findyourhomie.app/auth/callback/google` and
   `https://findyourhomie-app.vercel.app/auth/callback/google` to the redirect URIs. Keep the others.
2. **Supabase** > Authentication > URL Configuration: set the Site URL to `https://findyourhomie.app` and add
   `https://findyourhomie.app/auth/callback` to the redirect URLs. Keep the others.
3. **Vercel** > this project > Environment Variables: add Production to all six (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`,
   `SUPABASE_SECRET_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `PUSH_PRIVATE_KEY`). Then deploy production again.
4. Test on `https://findyourhomie-app.vercel.app`: sign up, log in, Google, a room, a message, a notification.
5. **Move the domain** in Vercel: remove `findyourhomie.app` and `www.findyourhomie.app` from the coming-soon project, then add
   both to this one, with www redirecting to the main address. DNS stays as it is.

Preview and production share one database, so test accounts are real accounts to everyone else. Remove them before inviting
people. Samples are off unless `SAMPLE_HOMIES=on`. `MAINTENANCE=on` closes every page. To go back, move the
domain back to the old project.
