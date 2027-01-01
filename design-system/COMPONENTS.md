# Components

Look here before building anything. All of these are live, in every state, at `/styleguide`.

## Notifications, celebrations and movement (December 30)

- `PushRow` (Settings), `PushNudge` (above the notifications list) and `PushOffer` (a sheet after a match or a room
  request, at most every two weeks): `src/components/pwa/`. They say "on" only after a real notification got through.
- `Moments` shows `MatchMoment` on any tab. Start one with `celebrate({ homie, chat, room? })` from `chat/store.ts`.
  With a `room` it says "It's a yes.", with the house and key.
- `HomiePulse quick` plays in half the time, for a moment inside the app.
- `Nobody name` is a first letter on soft shapes for someone without a photo, or an outline when there is no name.
- One-shot animations: `animate-land` (clay objects), `animate-swing` (bells, keys), `animate-beat` (just saved, liked
  or chosen), `animate-deal` (a deck's first card), `animate-meet-left/right` (two people), `stagger` (lists).
- Clay objects in the new colours: `designs/05-forest/assets/clay/`, made by `scripts/recolour-clay.mjs`.

## Basics: `src/components/ui`

| Component | Use | Variants and states |
| --- | --- | --- |
| `Button`, `buttonClass` | Actions; `buttonClass` styles a link | primary, yes (gold edge: Homie, Request, Post), raised (account screens), secondary, danger (ends something), ghost; md, lg; full; icon; loading; disabled |
| `IconButton` | Icon-only actions, always with a `label` | surface, soft; badge; disabled |
| `AddButton` | The green post button, one per screen | |
| `StickerChip`, `LifestyleChips` | Lifestyle traits | plain, shared; sm, md, lg; `tilted` for hero moments only |
| `ChipSelect` | Choosing traits | multi-select, max, disabled |
| `PillSelect` | Any of a few short answers, in words only | real checkboxes; the hint can change |
| `PillChoice` | One short answer, such as a distance | real radio buttons |
| `TextField`, `TextArea`, `PasswordField`, `SelectField`, `SearchBar`, `DateField`, `OtpInput`, `RangeSlider` | Input | hint, error, success, disabled; `optional` after a label; `reserve` keeps room for a message; `aside` puts a link on the message line |
| `Segmented` | Two or three views of one page | |
| `BottomSheet` | Filters, details, actions. Sheet on phones, dialog on desktop | drag, Escape or tap outside to close |
| `useToast` | Short confirmations | info, success, error; one action |
| `EmptyState` | Empty, error and offline | `icon` now, `art` for supplied characters |
| `Skeleton`, `SwipeCardSkeleton`, `RoomCardSkeleton` | Loading | |
| `ChaiWait`, `ChaiSketch` | Two homies over chai while a main page loads. `still` for "couldn't load" | |
| `WhenIdle` | Starts closed sheets after the first screen has settled, or at once with `now` | |
| `Photo` | Every photo. Reserves space, fades in, falls back | |
| `Avatar` | People. Without a photo: a drawing for samples, a plain outline for real people | any size |
| `Nobody` | The outline of a person, where a photo would be | |
| `Countdown` | Time left on a room request | |
| `MenuGroup`, `MenuRow` | Settings-style lists | note, badge |

## Chats: `src/components/chat`

| Component | Use |
| --- | --- |
| `MatchMoment` | "It's a match." Full screen on phones, a card from 768 px. Only when both people said yes |
| `ChatList` | New matches and conversations: loading, empty, error, search, labelled samples |
| `Conversation` | One chat. Full screen on phones, beside the list from 1280 px |
| `Bubbles` | Messages, grouped by sender and day: sending, not sent, photo, money reminder |
| `Composer` | The message box. Enter sends with a real keyboard, and starts a new line on phones |
| `SafetySheet` | Unmatch, block and report, for a match or anyone in the deck |
| `useChats` and `store.ts` | The one place matches, messages and unread counts live |
| `Confetti` (in `onboarding`) | One burst behind a photo that lands and stays |

## Cards: `src/components/cards`

| Component | Use |
| --- | --- |
| `SwipeDeck`, `SwipeActions`, `useDeck` | Swiping: drag, buttons, arrow keys, undo |
| `HomieSwipeCard`, `HomiePage` | A person: in the deck, and on a full page that opens over any screen and closes with the phone's Back button (`useBackCloses`). The words sit on the photo (`OnPhoto`), over a soft black fade (`photo-veil`). Anything a person hasn't said is left out. `mine` is the viewer's own lifestyle; `sample` on a homie shows the Sample tag |
| `RoomSwipeCard`, `RoomCard`, `RoomDetails` | A room: in the deck, as others will see it while posting, in full |
| `HomieBeside`, `RoomBeside` | `cards/beside.tsx`: the panel next to the swipe card on computers. Only what the card doesn't say. Pass `beside` to the swipe card with it |
| `QuickCard`, `useQuickQuestion` | `quick/`: one question on a card over the deck, a few swipes in. A few a day at most, and Not now is remembered. Pass it to `SwipeDeck` as `over` |
| `HabitList` | Quiz answers in full, for a person or a whole home |
| `IncomingRequestCard`, `RoomRequests`, `SentRequestRow`, `SentRequests` | Room requests, both sides |
| `StoryCard` | A story |
| `MatchScore` | The match score, white on green, on a full profile only. Cards don't show a score (Shrujal's choice) |
| `Fact`, `Verified` | Icon and text pair; verified mark |

## Happening near you: `src/components/happening`

| Component | Use |
| --- | --- |
| `HappeningCard` | Five newest items, in the right column from 1280 px. No `items` means loading |
| `HappeningTicker` | One line of news below 1280 px. Changes every 7.5 seconds, and waits while in use. Opens the sheet |
| `HappeningSheet`, `HappeningDetails` | The whole feed; the team or room behind an item |
| `FeedStatus` | "Sample" for made-up data, "Live" for real data |
| `DeckSearch`, `NoneFound` | `shell/deck-search.tsx`: search in plain words above a deck, with ideas to tap. Words are read in `lib/search.ts`. Pass it to `TopBar` as `search` |
| `SideRail`, `VerifyPromo`, `SearchSummary` | The right column, the blue tick offer, the search in words |

## Shell: `src/components/shell` and `src/components/pwa`

| Component | Use |
| --- | --- |
| `AppNav` (`TabBar`, `Sidebar`) | Five tabs in a floating pill, or a sidebar from 1024 px. Pages leave `--nav-space` free for the pill |
| `TopBar` | Page title and actions. Ends with `NoticeBell` unless it has a way `back` |
| `NoticeBell` | Opens all notifications and counts the new ones (`shell/notice-bell.tsx`) |
| `FilterRow` | The Filters button, then popular filters as words to tap (`lib/keywords.ts`). Sits under `TopBar` on both decks |
| `PastePost` | Paste a WhatsApp or Facebook post to start a listing. Reads it on the phone (`lib/read-post.ts`), shows what it found, then asks only for the rest |
| `ProfileFront` | The top of Me: main photo across the phone, round buttons on it, and a sheet that overlaps it with name, facts and strength |
| `FilterControl`, `PostSheet`, `InstallSheet` | Shared sheets. `InstallSheet` is glass, with a real button or steps to suit the browser |
| `InstallPrompt` | In the root layout. On phones, offers the app on every visit to the website, 5 seconds after opening (on Android, once the browser's own install button is ready), on Welcome and the tabs only. Waits for a calm moment; once a visit, where half an hour away counts as a new one. "I've already added it" stops it for good |
| `Neighbourhood` | Faint line drawing behind Homies and Rooms, from 768 px. Discovery screens only, never behind forms or chat |
| `AppStateProvider`, `useAppState` | Mock state shared by the tabs |

## Brand: `src/components/brand`

`Logo` (with its line), `LogoMark`, `Wordmark`, `Tagline`, `LifestyleIcon`. `HomieArt` and `RoomArt` are fallbacks for missing
photos only, never illustration.

## Welcome: `src/components/welcome`

| Component | Use |
| --- | --- |
| `Intro` | People and Homes examples that scroll by themselves, once per app opening for signed-out people, before Welcome (`welcome/intro.tsx`) |
| `HomiesHouse` | Our three 3D homies in the house from our logo, on the welcome screen. They are `designs/01-welcome/assets/homies-trio.webp`, also beside the account forms on computers |
| `WelcomeGoogle` | Continue with Google, for a screen with no form (`account/google.tsx`) |
| `Sparks`, `Tree`, `Tower` | Simple shapes for emotional screens |
| `ComingNext` | Holds the place of onboarding, terms and privacy until they exist |

## Accounts: `src/components/account`

| Component | Use |
| --- | --- |
| `AccountShell` | Logo, desktop artwork panel and form column around every account screen |
| `AccountSwitch` | The sliding green Sign up / Log in control |
| `Sky`, `Land` | Soft corner shapes, and Toronto with hills under the form |
| `AboutChips` | Roommates, Rooms, Community. Information, never filters |
| `SubmitButton` | A form's button: working, tick, stays focusable. `glass` for the Google button |
| `FormError` | A problem with the whole request, with an optional way out |
| `ScreenHeading` | Functional by default. `expressive` adds the gold full stop, for emotional moments only. `sparks` for Sign up |
| `BackLink`, `ResendCode`, `StartAgain`, `ScreenSkeleton` | Parts of an account screen |
| `LogOutButton` | On Me, only when someone is signed in |

`GoogleMark` is in `src/components/brand`. It is Google's logo: never recolour it.

## Onboarding: `src/components/onboarding`

| Component | Use |
| --- | --- |
| `LifestyleQuestion` | A whole question from settings: words, options and their pictures, `mode` single or multiple, progress, `required`, saving, problem, and what Back, Skip and Continue do |
| `LifestyleTiles` | Its picture tiles on their own |
| `ChoiceTiles` | One answer from a few, in words only |
| `Step`, `Tick` | The frame around any question; the ring or tick on an answer |
| `IntentQuestion`, `AboutQuestion`, `WorkQuestion`, `FoodQuestion`, `PhotosQuestion` | The questions so far. They only draw; `flow.tsx` loads and saves |
| `WhereQuestion`, `WhenQuestion`, `BudgetQuestion`, `RoomWhereQuestion`, `RentQuestion` | Where and when. `WhenQuestion` serves both moving in and a room coming free |
| `HabitQuestion`, `LanguagesQuestion` | The lifestyle quiz. Habits come from `HABITS` in `src/lib/habits.ts`, so answers and filters always match; words and pictures are in `ASK` |
| `DealBreakersQuestion`, `AboutMeQuestion`, `NotificationsQuestion` | The last questions |
| `Homie` | The clay mascot, popping up from behind Continue. `beside` gives it a prop from our artwork, `flip` turns it round, `cheer` makes it hop when the answer changes. Pass it as `foot`: it hides when there is no room |
| `usePhotos` | Up to six photos, each saved as it is chosen, one at a time |
| `CitySearch` | A city field that suggests as you type; `taken` places aren't offered. Its suggestions float, so nothing moves |
| `useDraft`, `useSave` | Picks kept while moving between questions; one save at a time, leaving only when it is confirmed |
| `AllSet` | The end of onboarding, from saved answers only (`previewOf`) |

To add a question: a column in a new file in `supabase/migrations`, its check in `src/lib/onboarding/questions.ts`, an
action, a small component like `FoodQuestion`, a page, and its place in `src/lib/onboarding/steps.ts`, which decides the
order and who sees it.

## Launch: `src/components/launch`

| Component | Use |
| --- | --- |
| `SplashScreen` | Wraps the app in the root layout. Shows Homie Pulse on a real launch only |
| `HomiePulse` | Logo, heartbeat and rings on their own. `size`, `tone="light"` on white. A new `key` replays it |
| `SplashLayers` | The full-screen picture. `SplashReplay` plays it in the style guide |

## Rooms, stories and the rest

| Component | Where | Use |
| --- | --- | --- |
| `ClayArt` | `brand/clay-art.tsx` | One approved clay object, for empty and happy moments. Errors and offline keep their plain icons |
| `RoomFactGrid`, `RoomMore` | `cards/room-cards.tsx` | The labelled facts, and everything after them. `RoomDetails` puts both together |
| `PostRoom` | `rooms/post-room.tsx` | The six-step listing form, for a new room or changing one. Unfinished ones stay on the phone |
| `RequestSheet`, `useTakeBack` | `rooms/ask.tsx` | Asking about a room, and undoing it |
| `Gallery` | `ui/gallery.tsx` | Several photos to swipe through |
| `usePicker`, `PhotoGrid` | `ui/photo-picker.tsx` | Adding, ordering and removing photos, each saved as it is chosen |
| `ShareButton`, `useShare` | `ui/share-button.tsx` | The phone's own share menu, or copying the link |
| `When`, `Countdown` | `ui/when.tsx`, `ui/countdown.tsx` | How long ago, and how long is left |
| `MenuGroup`, `MenuRow` | `ui/menu.tsx` | Rows of actions. `href` makes a real link, `danger` is for what can't be undone |
| `HomieMore` | `cards/homie-more.tsx` | More photos and the lines about them, loaded when a full profile opens |
| `ReportForm`, `ReportThing` | `chat/report-form.tsx` | Reporting a person, room or story |
| `PageTrouble`, `ListWaiting`, `PAGE` | `shell/page-trouble.tsx` | Signed out, unavailable and loading, for the pages under Me |
| `TextPage`, `HelpForm` | `legal` | Long reading pages, and writing to us |
| `Act`, `Suspend`, `ReadChat` | `admin/buttons.tsx` | Buttons for the admin area only |

## Adding one

1. Check nothing above fits, or could with one more variant.
2. Build it with tokens and every state.
3. Add it to `/styleguide` and to this file.
