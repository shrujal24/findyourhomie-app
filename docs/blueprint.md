# findyourhomie app blueprint — pages, features and components

Dec 10, 2026 · @Shrujal

## Key product decisions

Room and house listings stay in the app, as a separate Rooms tab beside Homies rather than a hidden toggle. Both tabs share one set of lifestyle filters (language, food, sleep, cleanliness), so a person can search for people and places the same way.

### Why two tabs instead of a toggle

- A toggle hides half the app; most new users would never flip it.
- Two tabs make the core promise visible: good rooms and better roommates.
- Onboarding asks **What brings you here?** and opens the right tab first.

### Three user intents (set in onboarding, changeable in Settings)

| Intent | What they see first | What they can post |
| --- | --- | --- |
| I need a room | Rooms tab, sorted by best lifestyle match | A homie profile |
| I have a room to fill | Homies tab, people looking for a room in their area | A room listing |
| Find homies to rent together | Homies tab, people in the same city and budget | A homie profile, then a group |

### Listing types in Rooms

Private room, shared room, whole apartment, whole house, basement unit, sublet or short term.

### Filters (shared by Homies and Rooms)

| Group | Filters |
| --- | --- |
| Basics | City and area or commute to a place, budget range, move-in date, lease length |
| Food | Vegetarian, eggetarian, Jain, halal, non-veg, veg-only kitchen |
| Language | Languages spoken (Hindi, Gujarati, Punjabi, Tamil, Telugu, Urdu, Bengali, Marathi, Malayalam, English, French and more) |
| Lifestyle | Work or study (mostly out, a mix, mostly home), bedtime, tidiness, guests and parties, smoking and drinking, pets. Same answers as the quiz, in `src/lib/habits.ts`. A home fits only if everyone in it does. People who haven't answered are hidden while that filter is on, and the filter says how many |
| Person | Gender (women, men, non-binary people; never for whole units), student or working, age range |
| Room only | Room type, furnished, utilities included, private bathroom, parking, laundry, near transit |

Sort options: Best match (default), Newest, Price low to high, Price high to low, Nearest, Move-in soonest.

Whole-unit listings from landlords must follow Ontario and other provincial human rights codes, so those listings cannot filter tenants by protected grounds. Lifestyle filters stay allowed. Confirm the exact rules with a lawyer before launch; caste and religion are never filters.

## App shell and navigation

The app is built phone-first: a five-tab bottom bar on phones, which becomes a left sidebar on tablets and desktop. Every main action sits within thumb reach.

| Element | Phone | Tablet and desktop |
| --- | --- | --- |
| Bottom tab bar | Homies, Rooms, Chats, Likes, Me (Stories opens from Me) | Becomes a left sidebar with the same five items |
| Top bar | Logo or page title, notifications bell, filter button where relevant | Same, plus search field |
| Post button | Floating + button: post a room, post a story, edit homie profile | Button in the sidebar |
| Badges | Unread count on Chats, new-match dot on Homies | Same |
| Bottom sheets | Filters, sort, actions, share, report | Become centred dialogs or side panels |
| Page transitions | Slide between pages, cards animate in | Softer fades |
| Pull to refresh | On every list | Refresh button |
| Install prompt | Guided Add to Home Screen sheet, shown after a moment of value | Install button in the browser bar (Chrome, Edge) |
| Safe areas | Respects notch and home indicator | Not needed |

## Onboarding and account pages

Onboarding should take under two minutes and end with a complete, matchable profile. One question per screen, with a progress bar and a Skip option wherever it's safe.

Only six screens come first: what brings you here, about you, where, budget, food and languages. That is enough for a real match score. The rest is asked when it helps: one-tap cards between swipes (a few a day at most), the move-in date when asking for a room, room details when posting one, and all of it any time in Me, Edit profile.

| Page | What's on it |
| --- | --- |
| Welcome / splash | One screen: logo, tagline, the three friends, Get started, Log in |
| Sign up | Continue with Google or email (Apple and phone later); terms and privacy links |
| Log in | Google, or email and password; forgot password |
| OTP / email verify | 6-digit email code, resend timer, change email (phone codes later) |
| Forgot / reset access | For email accounts only |
| What brings you here? | The three intents: need a room, have a room, rent together. Pick all that fit |
| Basics | Name, photo, age, gender, student or working, school or workplace (optional) |
| Where and when | City, preferred areas or commute point, move-in date, budget range |
| Lifestyle quiz | Food, languages, sleep, cleanliness, guests, smoking, drinking, pets, WFH; sticker-chip answers like the landing page |
| Deal-breakers | Pick up to 3 must-haves; these filter hard, everything else only ranks |
| About me | Short bio prompts ("My perfect Sunday…", "I'm the roommate who…"), up to 6 photos |
| Verify (optional) | Phone verified, email verified, school or work email, ID check later |
| Notifications permission | Explains why (matches, messages) before the browser asks |
| All set | Profile preview, match-ready score, start swiping |

## Homies: discover, swipe, matches

Homies is the heart of the app: swipe cards ranked by lifestyle match. There is no list and no total anywhere: not knowing who comes next keeps it exciting (Shrujal's decision, December 2026). A match only happens when both people say yes.

| Page | What's on it |
| --- | --- |
| Swipe deck (Homies home) | One card at a time: photo, name, age, match %, top shared chips ("Both veg", "Both speak Gujarati"), budget, area, move-in date. Swipe right = Homie, left = Pass, up = Super-like (later). Undo last pass |
| Homie profile (full) | Photo gallery, bio prompts, lifestyle chips, compatibility breakdown (where you match and differ), budget and area, verified badges, rooms they're listing, stories about them, Report / Block |
| Filters sheet | The shared filter set plus Homies-only filters; Save this search |
| It's a match! | Both photos, shared chips, confetti, Send a message, Keep swiping |
| Matches | New matches row (not yet chatted) and all matches; unmatch option |
| Likes you (later) | People who swiped right on you; possible paid feature |
| Rent together groups (later) | Create a group of 2–4 homies, shared shortlist of rooms, group chat |
| Empty deck state | "You've seen everyone nearby" with tips: widen area, adjust budget, check back tomorrow |

## Rooms: browse, detail, post

Rooms can be swiped like homies, ranked by how well you'd fit the people already living there. A right swipe sends the owner a request, and the owner has 48 hours to accept or it closes automatically. Posting a room takes six short steps.

| Page | What's on it |
| --- | --- |
| Map view | Pins with prices, tap to preview card; toggle list and map |
| Filters sheet | Shared filters plus room-only filters; Save this search with alerts for new matches |
| Listing detail | Photo gallery (full screen), price, deposit, utilities, lease, move-in, room and home features, house rules, map with transit and commute time, the current housemates with their lifestyle chips, poster profile, Message, Save, Share, Report |
| Post a room: 1 Type | Private room, shared room, whole apartment, whole house, basement, sublet |
| Post a room: 2 Place | Address (exact address hidden until match), area, transit |
| Post a room: 3 Details | Rent, deposit, utilities, lease length, move-in, furnished, bathroom, parking, laundry |
| Post a room: 4 Photos | Up to 12 photos, reorder, choose cover |
| Post a room: 5 Household | Who lives there, food, languages, house rules, who you're looking for |
| Post a room: 6 Preview and publish | Preview as others see it, publish, share link |
| My listings | Active, paused, filled; edit, pause, mark as filled, see views and messages |
| Listing filled | Celebrate, ask for a story about the new roommate |

### Swiping rooms and owner requests

1. The seeker swipes through room cards: photos, price, area, move-in, household chips, match %.
2. Swipe left passes. Swipe right sends a **room request** to the owner with the seeker's profile, lifestyle chips, budget, move-in date and an optional one-line note.
3. The owner sees the request in a Requests inbox with a 48-hour countdown, and swipes right (accept) or left (decline).
4. Owner accepts: it's a match, a chat opens between owner and seeker, and the seeker is notified.
5. Owner declines, or 48 hours pass with no answer: the request closes as a pass. The seeker sees a gentle "Not a fit this time" with similar rooms, never a rejection message.

| Page or element | What's on it |
| --- | --- |
| Room swipe deck | One room card at a time; Request (right), Pass (left), Save (up), Undo |
| Request note sheet | Optional short note before sending ("New job downtown, veg, quiet evenings") |
| Requests inbox (owner) | Incoming requests per listing, sorted by match %, each with time left; tap for full profile |
| Request card (owner) | Seeker photo, name, match %, shared chips, budget, move-in, note, countdown, Accept and Decline |
| My requests (seeker) | Pending with time left, accepted (go to chat), closed |
| Request reminders | Push to owner at 24 hours and 4 hours left |

Rules to confirm:

- A daily limit on room requests per seeker (for example 15) so owners aren't flooded.
- Owners can pause a listing to stop new requests; pending requests then close at once.
- A seeker can't re-request the same room for 30 days after a pass or expiry.
- Owners who let most requests expire get a nudge, and their listing ranks lower.

## Chat

Chat opens only after a mutual match or a message about a listing, which keeps spam out. Phone numbers and exact addresses stay private until users choose to share them.

| Page | What's on it |
| --- | --- |
| Chats list | Conversations with photo, name, last message, time, unread badge; tabs for Homies and Rooms enquiries; search |
| Conversation | Messages, typing indicator, read receipts, photos, quick replies ("Is it still available?", "Can I see it this weekend?"), listing card pinned at top for room chats |
| Icebreakers | Suggested first messages built from shared chips |
| Schedule a viewing (later) | Pick a date and time, both confirm, reminder |
| Chat actions sheet | View profile, mute, unmatch, block, report |
| Safety banner | First-chat tips: meet in public, never pay before seeing the place |

## Stories feed

Stories are short, positive posts about great roommates and homes. They double as social proof and as shareable Instagram content.

| Page | What's on it |
| --- | --- |
| Stories feed | Cards with photo, short story, tags ("Chai buddies", "Diwali at home"), city, likes; filter by city or tag |
| Story detail | Full story, photos, tagged homie (with consent), like, share, comment (later), report |
| Write a story | Photo, text, tags, tag your homie (they approve before it shows), share to Instagram |
| Story approval | Notification to the tagged homie: approve or decline |
| My stories | Your posts and stories you're tagged in |

## Me: profile, saved, notifications, settings

The Me tab holds everything personal: how others see you, what you've saved and how the app behaves.

| Page | What's on it |
| --- | --- |
| My profile (preview) | Exactly how others see you, profile strength meter, Edit button |
| Edit profile | Photos, basics, bio prompts, lifestyle chips, deal-breakers, budget, area, move-in date |
| Looking status | Actively looking, open to offers, found my homie (hides you from the deck) |
| Saved | Tabs for saved rooms, saved homies, saved searches; remove, compare 2–3 rooms (later) |
| Notifications | New matches, messages, likes, room requests received, request accepted or closed, new rooms for saved searches, story approvals, listing views; mark all read |
| Settings: account | Phone, email, linked logins, change intent, pause account, delete account |
| Settings: privacy | Who can see me (everyone, matches only), hide age, show distance, blocked users |
| Settings: notifications | Push, email, per type on or off, quiet hours |
| Settings: preferences | Language of the app (English first, Hindi and French later), units, theme (light, dark) |
| Verification centre | Phone, email, school or work email, ID (later) with badge status |
| Invite friends | Share link, WhatsApp share, referral count |
| Help and support | FAQ, contact us, report a problem, safety tips |
| About and legal | Terms, privacy policy, community guidelines, licences, app version |
| Log out | Confirm sheet |

## Trust and safety

Rental scams are common in student WhatsApp groups, so visible safety features are part of the pitch, not an afterthought.

- **Report flow:** reason picker (fake profile, scam, harassment, discrimination, other), optional details and screenshot, confirmation.
- **Block:** hides both people from each other everywhere.
- **Verified badges:** phone, email, school or work email, later ID.
- **Scam warnings:** banner when a message asks for a deposit before a viewing, or contains e-transfer or crypto requests.
- **Listing checks:** duplicate photo detection and price-too-good warnings (later).
- **Privacy defaults:** exact address and phone hidden until the user shares them.
- **Community guidelines page:** linked from sign-up, reports and the footer.
- **Account suspended page:** reason and an appeal button.

## System and utility pages

These are the pages people hit when something is missing, broken or loading. Each gets a friendly homie illustration and one clear next step.

| Page | When it shows | Next step offered |
| --- | --- | --- |
| Offline | No connection | Shows cached chats and saved items, Retry |
| App down / maintenance | Planned or unplanned outage | Status message, expected time, Instagram link |
| 404 not found | Bad or old link | Go to Homies or Rooms |
| Something went wrong | Unexpected error | Retry, report problem |
| Listing no longer available | Room filled or removed | See similar rooms |
| Profile unavailable | User paused, deleted or blocked | Back to deck |
| Update available | New version deployed | Refresh now |
| Likes | `/likes`, its own tab | Everyone who tapped Homie on you: Pass or Homie. A yes opens the chat. A pass is never announced |
| Install app sheet | 5 seconds after opening on a phone, on every visit to the website until it is installed, or after first match or first saved room | iPhone steps (Share, Add to Home Screen) or Android Install button |
| Enable notifications | After install or first chat | Turn on alerts |
| Session expired | Logged out | Log in again |
| Loading skeletons | While any list or page loads | Grey shimmer shapes, no spinners on main pages |
| Empty states | No matches, no chats, no saved items, no stories | One action to fill it |
| Public share pages | Listing, profile or story opened from WhatsApp or Instagram without an account | Preview plus Join to message |
| Landing page | Logged-out visitors to findyourhomie.app | Today's waitlist page, later becomes sign-up |

## Shared component library

These building blocks are reused across pages. Designing them once keeps every screen consistent and speeds up the build.

| Group | Components |
| --- | --- |
| Navigation | Bottom tab bar, desktop sidebar, top app bar, back button, segmented control, tabs |
| Cards | Homie swipe card, room swipe card, room request card with countdown, homie compact card, room listing card, room map preview card, story card, match card, chat row, notification row |
| Chips and badges | Lifestyle sticker chip (from the landing page), filter chip, match % badge, verified badge, unread badge, "New" tag, price tag |
| Inputs | Text field, phone field with country code, OTP boxes, search bar, range slider (budget), date picker, multi-select chips, toggle switch, photo uploader with reorder |
| Buttons | Primary (forest green), secondary (outline), icon button, floating + button, swipe action buttons (pass, homie, super-like, undo) |
| Overlays | Bottom sheet, dialog, toast, snackbar with undo, full-screen photo viewer, action sheet |
| Feedback | Skeleton loaders, empty state, error state, progress bar, confetti and match celebration, pull-to-refresh |
| Profile pieces | Avatar, photo gallery, bio prompt block, compatibility breakdown bar, profile strength meter |
| Rooms pieces | Price block, features grid, house rules list, map block with commute, housemates strip |
| Brand | Logo, wordmark, homie illustrations (for empty and error states), icon set, colour and type tokens |

## Admin (internal)

A small admin area for you and Ajay only, desktop-first. It doesn't need polish, but it must exist before launch to handle reports.

- **Dashboard:** sign-ups, active users, matches, listings, messages per day.
- **Reports queue:** review reported profiles, listings, stories and messages; warn, hide, suspend.
- **Users:** search, view, verify, suspend, delete.
- **Listings:** search, hide, mark as scam.
- **Stories moderation:** approve featured stories for the feed and Instagram.
- **Waitlist:** import emails from the Google Sheet and send the launch invite.
- **Announcements:** maintenance banner and in-app notices.

## MVP vs later

The proposed first launch is onboarding, swipe matching, chat, room listings and the safety basics. Stories, groups and paid features follow once real users are active. This is a starting proposal to edit.

| Area | MVP (launch) | Later |
| --- | --- | --- |
| Onboarding | Sign up, intent, basics, lifestyle quiz, photos, deal-breakers | ID verification, app language choice |
| Homies | Swipe deck, full profile, filters, match screen, matches | Likes you, super-like, rent-together groups |
| Rooms | Room swipe deck, filters, listing detail, room requests with 48-hour expiry, owner requests inbox, post a room, my listings | Map view, saved-search alerts, compare rooms, scam detection |
| Chat | Chats list, conversation, photos, block and report, safety banner | Viewing scheduler, read receipts, voice notes |
| Stories | None (seed a few on Instagram instead) | Feed, write, tag and approve, share to Instagram |
| Me | Profile, edit, looking status, saved, notifications, settings, help, legal | Invite friends rewards, dark mode |
| System | Offline, 404, error, maintenance, install sheet, notifications prompt, skeletons, empty states, public share pages | Update banner polish |
| Admin | Reports queue, users, listings | Dashboard charts, announcements |

- [ ] Review this list with Ajay and mark anything missing
- [ ] Pick final MVP scope
- [ ] Start the clickable mobile designs from the MVP pages
