# Components

Look here before building anything. All of these are live, in every state, at `/styleguide`.

## Basics: `src/components/ui`

| Component | Use | Variants and states |
| --- | --- | --- |
| `Button`, `buttonClass` | Actions; `buttonClass` styles a link | primary, raised (account screens), secondary, coral, ghost; md, lg; full; icon; loading; disabled |
| `IconButton` | Icon-only actions, always with a `label` | surface, soft; badge; disabled |
| `AddButton` | The coral post button, one per screen | |
| `StickerChip`, `LifestyleChips` | Lifestyle traits | plain, shared; sm, md, lg; `tilted` for hero moments only |
| `ChipSelect` | Choosing traits | multi-select, max, disabled |
| `PillSelect` | Any of a few short answers, in words only | real checkboxes; the hint can change |
| `PillChoice` | One short answer, such as a distance | real radio buttons |
| `TextField`, `PasswordField`, `SelectField`, `SearchBar`, `OtpInput`, `RangeSlider` | Input | hint, error, success, disabled; `reserve` keeps room for a message; `aside` puts a link on the message line |
| `Segmented` | Two or three views of one page | |
| `BottomSheet` | Filters, details, actions. Sheet on phones, dialog on desktop | drag, Escape or tap outside to close |
| `useToast` | Short confirmations | info, success, error; one action |
| `EmptyState` | Empty, error and offline | `icon` now, `art` for supplied characters |
| `Skeleton`, `SwipeCardSkeleton`, `RoomCardSkeleton` | Loading | |
| `Photo` | Every photo. Reserves space, fades in, falls back | |
| `Avatar` | People, with a drawn fallback | any size |
| `Countdown` | Time left on a room request | |
| `MenuGroup`, `MenuRow` | Settings-style lists | note, badge |

## Cards: `src/components/cards`

| Component | Use |
| --- | --- |
| `SwipeDeck`, `SwipeActions`, `useDeck` | Swiping: drag, buttons, arrow keys, undo |
| `HomieSwipeCard`, `HomieRow`, `HomieDetails` | A person: in the deck, in a list, in full |
| `RoomSwipeCard`, `RoomCard`, `RoomDetails` | A room: in the deck, in a list, in full |
| `HabitList` | Quiz answers in full, for a person or a whole home |
| `IncomingRequestCard`, `RoomRequests`, `SentRequestRow`, `SentRequests` | Room requests, both sides |
| `StoryCard` | A story |
| `MatchBadge` | The match score in its house shape |
| `Fact`, `Verified` | Icon and text pair; verified mark |

## Shell: `src/components/shell` and `src/components/pwa`

| Component | Use |
| --- | --- |
| `AppNav` (`TabBar`, `Sidebar`) | Five tabs, or a sidebar from 1024 px |
| `TopBar` | Page title and actions |
| `FilterControl`, `PostSheet`, `InstallSheet` | Shared sheets |
| `Neighbourhood` | Faint line drawing behind Homies and Rooms, from 768 px. Discovery screens only, never behind forms or chat |
| `AppStateProvider`, `useAppState` | Mock state shared by the tabs |

## Brand: `src/components/brand`

`Logo`, `LogoMark`, `Wordmark`, `LifestyleIcon`. `HomieArt` and `RoomArt` are fallbacks for missing
photos only, never illustration.

## Welcome: `src/components/welcome`

| Component | Use |
| --- | --- |
| `WelcomeArt` | The space for the three friends |
| `CornerShapes`, `Underline`, `Sparks`, `Wave`, `Tree`, `Tower` | Simple shapes for emotional screens |
| `TopCorner` | The soft teal corner |
| `ComingNext` | Holds the place of onboarding, terms and privacy until they exist |

## Accounts: `src/components/account`

| Component | Use |
| --- | --- |
| `AccountShell` | Logo, desktop artwork panel and form column around every account screen |
| `AccountSwitch` | The sliding coral glass Sign up / Log in control |
| `Sky`, `Land` | Soft corner shapes, and Toronto with hills under the form |
| `AboutChips` | Roommates, Rooms, Community. Information, never filters |
| `SubmitButton` | A form's button: working, tick, stays focusable. `glass` for the Google button |
| `FormError` | A problem with the whole request, with an optional way out |
| `ScreenHeading` | Functional by default. `expressive` adds the coral full stop, for emotional moments only. `sparks` for Sign up |
| `BackLink`, `ResendCode`, `StartAgain`, `ScreenSkeleton` | Parts of an account screen |
| `LogOutButton` | On Me, only when someone is signed in |

`GoogleMark` is in `src/components/brand`. It is Google's logo: never recolour it.

## Launch: `src/components/launch`

| Component | Use |
| --- | --- |
| `SplashScreen` | Wraps the app in the root layout. Shows Homie Pulse on a real launch only |
| `HomiePulse` | Logo, heartbeat and rings on their own. `size`, `tone="light"` on cream. A new `key` replays it |
| `SplashLayers` | The full-screen picture. `SplashReplay` plays it in the style guide |

## Not built yet

Confetti, progress steps, choice cards and chat bubbles. Each arrives with the first
approved screen that needs it.

## Adding one

1. Check nothing above fits, or could with one more variant.
2. Build it with tokens and every state.
3. Add it to `/styleguide` and to this file.
