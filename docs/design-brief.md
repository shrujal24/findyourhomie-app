# findyourhomie — design brief for mockups

> The colours, logo and match badge below are the first version. Since December 30, 2026 the brand is forest green, gold and
> white: see `design-system/BRAND_GUIDELINES.md`.

Use this brief to design mobile app mockups for findyourhomie. Design one screen at a time, always
in the style described in sections 2 and 3, on an iPhone 15 size screen (390 × 844 pt).

---

## 1. The product in one minute

**findyourhomie** is a mobile-first web app (installable to the home screen) for finding rooms and
compatible roommates in Canada.

- **Promise:** "Good rooms. Better roommates."
- **Tagline:** "We're building a better way to find roommates who match your lifestyle, not just your budget."
- **Who it's for:** South Asian students and young professionals in Canada first (Brampton,
  Mississauga, Toronto), then everyone. Today they find rooms through messy WhatsApp groups and
  Facebook Marketplace, with scams, no filters and no idea who they'll live with.
- **What makes it different:** people are matched on lifestyle and culture — food (veg, Jain, halal,
  non-veg), languages spoken, sleep schedule, cleanliness, guests, smoking, drinking, WFH — not only
  on price and location.
- **Two sides:** people looking for a room, and people with a room to fill (plus people who want
  to team up and rent together).
- **Feel:** warm, playful, trustworthy and premium. Friendly like a group of friends; never like a
  dating app, never like a boring rental site.

## 2. Brand and visual style

**Colours**

| Name | Hex | Use |
| --- | --- | --- |
| Teal | #007C7C | Primary buttons, active tab, links |
| Deep teal | #064B4D | Headings and body text |
| Coral | #FF6B5B | Accents, hearts, matches, highlights, the "Better roommates." swipe |
| Cream | #FFF8EE | App background |
| Muted teal | #A4D4CF | Soft fills, background blobs, chips |
| White | #FFFFFF | Cards, inputs |

**Typography**

- Headings and buttons: Outfit (bold, rounded, friendly).
- Body: DM Sans.
- Wordmark: "findyour" in teal + "homie" in coral, rounded heavy font (Nunito Black).

**Logo**

- The original logo: a teal circle with a white lowercase "h" shaped like a house and a small coral
  heart inside, next to the wordmark. Use the files in `public/brand/`; don't invent a new logo.

**Illustration style**

- Stylized 3D characters (Pixar-like but grounded): young South Asian adults in their 20s, warm
  laughing expressions, soft studio lighting. The main cast: a guy in a teal hoodie with cream
  headphones round his neck, a girl with long wavy hair in a cream sweater with sunglasses on her
  head, and a guy with curly hair, round glasses and a coral hoodie.
- Used on the welcome screens, onboarding, empty states, success and error screens.
- Real user profiles use real photos; illustrated avatars are only a fallback.

**Design language**

- Lots of cream space, soft rounded cards (24–32 px corners), soft shadows.
- **Sticker-style lifestyle chips:** white pill stickers with a small custom icon and bold text,
  slightly rotated on hero screens ("Chai > coffee", "Veg kitchen", "Night owl", "Quiet hours",
  "WFH", "Clean space"). Use custom icons, not emoji.
- **Signature detail:** the match score sits in a teal house-shaped badge ("94% match").
- Coral dotted paths and small coral sparks connect things playfully.
- Teal and coral organic blobs in screen corners.
- Bottom sheets with rounded tops for filters and actions.
- Celebration moments use confetti in teal, coral and muted teal.

## 3. Experience principles (most important)

1. **User experience first, zero glitches.** Everything is obvious, fast and smooth.
2. **Best-in-class UI second.** Beautiful, consistent, delightful animations that make people come back.

- Phone-first: everything important is reachable with the thumb, at the bottom of the screen.
- Tap targets at least 44 pt; clear pressed states.
- Every screen has a designed loading (skeleton), empty, error and offline state.
- Short, friendly copy in plain English; "homie" used naturally, not in every sentence.
- Safety is visible: verified badges, scam warnings, privacy by default.

## 4. App structure

**Bottom tab bar (5 tabs):** Homies · Rooms · Chats · Stories · Me

- Active tab: teal icon with a soft muted-teal pill behind it.
- Badges: coral count on Chats, coral dot on Homies for new matches.
- A coral floating + button where posting makes sense (post a room, post a story).
- On tablet and desktop the tab bar becomes a left sidebar.

## 5. Screens

### 5.1 Welcome and account

1. **Welcome:** logo, 3D homies, "Good rooms. / Better roommates." headline (second line in cream
   text on a coral brush swipe), tagline, one screen with no slides, big "Get started" button,
   "I already have an account · Log in" link.
2. **Sign up:** Continue with Google or email (Apple and phone later); terms and privacy links.
3. **Log in:** Google, or email and password.
4. **Email verification:** six code boxes, resend timer, "change email".
5. **Forgot password** and **Reset password.** Details in `designs/02-account/spec.md`.

### 5.2 Onboarding (one question per screen, progress bar at top, under 2 minutes)

1. **What brings you here?** three big choice cards: "I need a room", "I have a room to fill",
   "Find homies to rent together".
2. **Basics:** first name, photo, age, gender, student or working, school or workplace (optional).
3. **Where and when:** city, preferred areas, move-in date, budget range slider.
4. **Lifestyle quiz:** sticker chips to tap — food, languages, sleep (early bird / night owl),
   cleanliness, guests, smoking, drinking, pets, WFH.
5. **Deal-breakers:** pick up to 3 must-haves.
6. **About me:** fun prompts ("My perfect Sunday…", "I'm the roommate who…"), up to 6 photos.
7. **Verify (optional):** phone, email, school or work email badges.
8. **Turn on notifications:** friendly explanation before the system prompt.
9. **All set:** profile preview, confetti, "Start finding homies".

### 5.3 Homies tab (roommate matching)

1. **Swipe deck:** one card at a time — photo, name, age, verified badge, what they do, area,
   budget, move-in date, house-shaped match % badge, 3–4 "where you match" chips ("Both veg",
   "Both speak Gujarati", "Both early birds"), one line of bio. Buttons: Undo, Pass, Homie.
   Swipe right = Homie, left = Pass. Top bar: title, Swipe / List toggle, filter button.
2. **List view:** compact homie cards in a list with sort and filter.
3. **Full homie profile:** photo gallery, bio prompts, lifestyle chips, compatibility breakdown
   (where you match and where you differ), budget and area, rooms they list, stories about them,
   Report / Block.
4. **Filters bottom sheet:** area, budget, move-in, food, languages, sleep, cleanliness, smoking,
   drinking, pets, student or working, age range; "Save this search".
5. **It's a match!:** both photos, shared chips, confetti, "Send a message", "Keep swiping".
6. **Empty deck:** illustration, "You've seen everyone nearby", tips to widen the search.

### 5.4 Rooms tab (room listings, also swipeable)

1. **Room swipe deck:** photo, price per month ("$850 / month with utilities"), title ("Sunny room,
   veg kitchen"), area, move-in date, room type label ("Private room"), match %, current housemates
   as small avatars ("Live with Diya and Harman"), household chips, save (bookmark).
   Buttons: Undo, Pass, **Request**.
2. **List view and map view:** price pins on a map, tap a pin for a preview card.
3. **Listing detail:** full-screen photo gallery, price, deposit, utilities, lease, move-in, room and
   home features, house rules, map with commute time, the housemates with their lifestyle chips,
   poster profile, Request / Save / Share / Report.
4. **Filters bottom sheet:** room type (private room, shared room, whole apartment, whole house,
   basement, sublet), price, area, move-in, furnished, utilities included, private bathroom,
   parking, laundry, near transit, plus household food and languages.
   Sort: best match, newest, price, nearest, move-in soonest.

### 5.5 Room requests (key process)

How it works:

1. A seeker swipes right (Request) on a room and can add a short note.
2. The owner receives a **room request** with the seeker's profile, lifestyle chips, budget,
   move-in date and note.
3. The owner has **48 hours** to accept or decline. A countdown is shown on every request.
4. Accepted → it's a match, a chat opens between owner and seeker.
5. Declined or no answer in 48 hours → it closes gently ("Not a fit this time") and similar rooms
   are suggested. Never show a harsh rejection.

Screens:

1. **Request note sheet:** optional one-line note before sending, "Send request" button.
2. **Request sent:** friendly confirmation with the 48-hour expectation.
3. **Owner's requests inbox:** requests per listing, sorted by match %, each with time left.
4. **Request card (owner):** photo, name, match %, shared chips, budget, move-in, note, countdown
   ring, Accept and Decline.
5. **My requests (seeker):** pending (time left), accepted (go to chat), closed.

### 5.6 Post a room (6 short steps with a progress bar)

1. Type (private room, shared room, whole apartment, whole house, basement, sublet).
2. Place (area, address hidden until match, nearby transit).
3. Details (rent, deposit, utilities, lease, move-in, furnished, bathroom, parking, laundry).
4. Photos (up to 12, reorder, choose cover).
5. Household (who lives there, food, languages, house rules, who you're looking for).
6. Preview and publish, then share link.

Also: **My listings** (active, paused, filled; views and requests count) and **Listing filled**
celebration asking for a roommate story.

### 5.7 Chats

1. **Chats list:** Homies / Rooms toggle, search, "New matches" row of avatars with coral rings,
   conversations with last message, time and unread badge. Room requests with countdown appear
   under Rooms.
2. **Conversation:** messages, typing indicator, photos, quick replies ("Is it still available?",
   "Can I see it this weekend?"), the listing card pinned at the top for room chats, icebreaker
   suggestions built from shared chips, a safety tip banner on the first chat ("Never pay before
   seeing the place").
3. **Chat actions sheet:** view profile, mute, unmatch, block, report.

### 5.8 Stories (positive roommate stories)

1. **Stories feed:** cards led by one photo (the shared home or the roommates together), a title
   ("Two strangers, one pressure cooker"), names and area, a short story, tags ("Chai buddies",
   "Veg kitchen"), likes. Filter by city or tag.
2. **Story detail.**
3. **Write a story:** photo, text, tags, tag your homie (they approve before it shows), share to
   Instagram.

### 5.9 Me tab (control centre)

1. **Me home:** small profile preview with a profile strength meter and Edit button, then rows:
   Looking status, My listings, My requests, Saved, Notifications, Verification, Invite friends,
   Settings, Help, About and legal, Log out.
2. **Edit profile.**
3. **Saved:** saved rooms, saved homies, saved searches.
4. **Notifications:** matches, messages, room requests, request accepted or closed, new rooms for
   saved searches, story approvals.
5. **Settings:** account, privacy (who can see me), notifications, app preferences.
6. **Verification centre:** phone, email, school or work email, ID (later), with badge status.

### 5.10 Trust and safety

- Verified badges on profiles and listings.
- Report flow (fake profile, scam, harassment, discrimination, other) and Block.
- Scam warning banner in chat when someone asks for money before a viewing.
- Exact address and phone number hidden until the user shares them.

### 5.11 System screens (each with a friendly homie illustration and one clear action)

Offline, maintenance ("We're doing some quick fixes"), 404, something went wrong, listing no longer
available, profile unavailable, update available, session expired, **Add to Home Screen guide**
(iPhone: Share → Add to Home Screen, with simple step visuals), **turn on notifications**, loading
skeletons, empty states (no matches, no chats, no saved items, no stories), and public share pages
for a listing or profile opened from WhatsApp.

## 6. Shared components

Bottom tab bar, top bar, Swipe / List segmented control, buttons (primary teal, outline, coral
accent, icon, floating +), swipe action buttons (Undo, Pass, Homie, Request), lifestyle sticker
chip, filter chip, house-shaped match badge, verified badge, unread badge, price tag, homie swipe
card, room swipe card, compact cards, request card with countdown ring, chat row, notification row,
text input, search bar, OTP boxes, budget range slider, date picker, photo uploader, bottom sheet,
dialog, toast, skeleton loader, empty state, confetti celebration, profile strength meter,
compatibility bar.

---

## 7. How to ask for mockups (copy these prompts)

Start each request with this style line:

> Design a high-fidelity iPhone app screen (390 × 844) for findyourhomie, following the brand
> brief: cream #FFF8EE background, teal #007C7C primary, coral #FF6B5B accents, deep teal #064B4D
> text, muted teal #A4D4CF soft fills, Outfit headings and DM Sans body, soft rounded cards,
> sticker-style lifestyle chips with custom icons (no emoji), teal house-shaped match badge, 3D
> South Asian homie characters for illustrations, bottom tab bar Homies · Rooms · Chats · Stories ·
> Me. Warm, playful, premium, not a dating app. Show the full screen in a phone frame, readable
> text, realistic content.

Then add one screen, for example:

1. "Screen: onboarding step 4, lifestyle quiz — tappable sticker chips grouped by Food, Languages,
   Sleep, Cleanliness, Social; progress bar 4 of 9; Continue button at the bottom."
2. "Screen: Homies swipe deck — Diya, 23, nursing student at Humber, Etobicoke, $750–$900, Feb 1,
   94% match, chips Both veg / Both speak Gujarati / Both early birds, Undo / Pass / Homie buttons."
3. "Screen: Rooms swipe deck — $850 / month with utilities, Sunny room, veg kitchen, Bramalea
   Brampton, Feb 1, Private room, 93% match, live with Diya and Harman, Undo / Pass / Request."
4. "Screen: owner's room requests inbox — three requests with match %, chips and 48-hour countdown
   rings, Accept / Decline."
5. "Screen: It's a match! celebration with both people, shared chips and confetti."
6. "Screen: Me tab control centre with profile strength meter and settings rows."

Tips: ask for one screen per image, keep the same characters and colours across screens, and ask
for a variation ("same screen, two alternative layouts") when you want options.
