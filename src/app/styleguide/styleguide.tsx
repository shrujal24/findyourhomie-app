"use client";

import { ArrowLeft, Bell, Bookmark, Hand, Mail, Plus, Send, SlidersHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AboutChips, FormError, ScreenHeading, SubmitButton } from "@/components/account/parts";
import { HomiePulse } from "@/components/launch/homie-pulse";
import { SplashReplay } from "@/components/launch/splash-replay";
import { GoogleMark } from "@/components/brand/google-mark";
import { HomieArt } from "@/components/brand/homie-art";
import { ICON_NAMES, LifestyleIcon } from "@/components/brand/lifestyle-icon";
import { Logo, LogoMark, Wordmark } from "@/components/brand/logo";
import { HappeningCard, HappeningTicker } from "@/components/happening/feed";
import { SearchSummary, VerifyPromo } from "@/components/happening/rail";
import { NO_FILTERS } from "@/lib/filters";
import { HAPPENINGS } from "@/lib/happening";
import { HomieSwipeCard } from "@/components/cards/homie-cards";
import { Bubbles } from "@/components/chat/bubbles";
import { Composer } from "@/components/chat/composer";
import { MatchMoment } from "@/components/chat/match-moment";
import { SafetySheet } from "@/components/chat/safety-sheet";
import type { Bubble } from "@/components/chat/store";
import { MatchScore } from "@/components/cards/match-score";
import { IncomingRequestCard, SentRequestRow } from "@/components/cards/request-cards";
import { RoomCard, RoomSwipeCard } from "@/components/cards/room-cards";
import { StoryCard } from "@/components/cards/story-card";
import { SwipeActions, SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck } from "@/components/cards/use-deck";
import type { InstallMode } from "@/components/pwa/install";
import { InstallSheet } from "@/components/pwa/install-sheet";
import { Sidebar, TabBar } from "@/components/shell/app-nav";
import { Neighbourhood } from "@/components/shell/neighbourhood";
import { Avatar } from "@/components/ui/avatar";
import { Nobody } from "@/components/ui/nobody";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { AddButton, Button, IconButton } from "@/components/ui/button";
import { ChipSelect, PillChoice, PillSelect, LifestyleChips } from "@/components/ui/chips";
import { ChaiSketch } from "@/components/brand/chai-sketch";
import { EmptyState, RoomCardSkeleton, SwipeCardSkeleton } from "@/components/ui/feedback";
import { DateField, OtpInput, PasswordField, RangeSlider, SearchBar, SelectField, TextField } from "@/components/ui/fields";
import { Gallery } from "@/components/ui/gallery";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { Photo } from "@/components/ui/photo";
import { Segmented } from "@/components/ui/segmented";
import { Toast, useToast } from "@/components/ui/toast";
import { BUDGET_MAX, BUDGET_MIN, money } from "@/lib/filters";
import { ChoiceTiles, OCCUPATIONS } from "@/components/onboarding/basics";
import { CitySearch } from "@/components/onboarding/city-search";
import { FOOD_OPTIONS } from "@/components/onboarding/food";
import { LifestyleTiles } from "@/components/onboarding/lifestyle-question";
import { HABITS } from "@/lib/habits";
import { FOOD, type LifestyleId } from "@/lib/lifestyle";
import { areaOf } from "@/lib/places";
import { DURATION, EASE } from "@/lib/tokens";
import { HOMIES, INCOMING_REQUESTS, ME, ROOMS, SENT_REQUESTS, STORIES } from "@/lib/mock-data";
import type { Homie as PersonCard } from "@/lib/types";
import type { HomieLook } from "@/lib/types";

const COLOURS = [
  ["Forest green", "#052B20", "primary"], ["Golden yellow", "#FFB800", "accent"], ["White", "#FFFFFF", "canvas"],
  ["Mist", "#EDF5F0", "surface-soft"], ["Sage", "#CBDED3", "line"], ["Logo green", "#007D38", "logo"],
];
const TYPE = [
  ["text-hero", "40, one per screen at most"], ["text-display", "32, onboarding headlines"], ["text-heading", "24, page and section titles"], ["text-title", "20, card titles"],
  ["text-lead", "18, intro lines"], ["text-body", "16, reading text"], ["text-small", "14, supporting text"], ["text-caption", "12, tab labels and stamps"],
];
const SPACE = [["w-1", 4], ["w-2", 8], ["w-3", 12], ["w-4", 16], ["w-6", 24], ["w-8", 32], ["w-12", 48]] as const;
const INSTALL: { mode: InstallMode; label: string }[] = [
  { mode: "ios", label: "iPhone, Safari" },
  { mode: "ios-chrome", label: "iPhone, Chrome" }, { mode: "native", label: "Android prompt" }, { mode: "manual", label: "Browser menu" },
  { mode: "in-app", label: "Inside Instagram" }, { mode: "installed", label: "Installed" },
];
const SECTIONS = ["Brand", "Foundations", "Buttons", "Chips", "Inputs", "Overlays", "Feedback", "Photos", "Homie cards", "Chats", "Room cards", "Requests", "Stories", "Menus and galleries", "Navigation", "Accounts", "Homie Pulse"];
const slug = (s: string) => s.toLowerCase().replace(/\s/g, "-");
const noop = () => {};

/** No photo, budget or score, as real profiles can be. */
const SPARSE: PersonCard = { id: "sparse", name: "Example", age: 24, area: "Brampton", spots: [], budget: null, match: null, verified: false, lifestyle: ["veg", "tidy", "hindi"], habits: { tidiness: "super" } };

export function Styleguide() {
  return (
    <main className="mx-auto max-w-5xl px-(--gutter) pt-[calc(env(safe-area-inset-top)+16px)] pb-12">
      <Link href="/homies" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary"><ArrowLeft size={18} aria-hidden="true" />Back to the app</Link>
      <h1 className="mt-3 text-hero font-semibold">Style guide</h1>
      <p className="mt-2 max-w-prose text-ink-soft">Every shared component and its states. Add new ones here first.</p>
      <nav aria-label="Sections" className="no-scrollbar -mx-(--gutter) mt-6 flex gap-2 overflow-x-auto px-(--gutter) py-1">
        {SECTIONS.map((s) => <a key={s} href={`#${slug(s)}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-surface px-4 font-display font-semibold shadow-sticker">{s}</a>)}
      </nav>
      <BrandSection />
      <FoundationSection />
      <ButtonSection />
      <ChipSection />
      <InputSection />
      <OverlaySection />
      <FeedbackSection />
      <PhotoSection />
      <HomieSection />
      <ChatSection />
      <HappeningSection />
      <RoomSection />
      <RequestSection />
      <StorySection />
      <MenuSection />
      <NavSection />
      <AccountSection />
      <PulseSection />
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section id={slug(title)} className="mt-12 scroll-mt-4">
      <h2 className="mb-6 text-heading font-semibold">{title}</h2>
      <div className="space-y-8">{children}</div>
    </section>
  );
}

function Demo({ name, children, row = false }: { name: string; children: ReactNode; row?: boolean }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-3 font-sans text-small font-semibold text-ink-soft">{name}</h3>
      <div className={row ? "flex flex-wrap items-center gap-3" : ""}>{children}</div>
    </div>
  );
}

function PulseSection() {
  const [turn, setTurn] = useState(0);
  return (
    <Section title="Homie Pulse">
      <Demo name="The splash screen: at launch only"><SplashReplay /></Demo>
      <Demo name="The pulse on its own: for a match, an accepted request, finishing onboarding">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid h-90 place-items-center overflow-hidden rounded-panel bg-primary"><HomiePulse key={`a${turn}`} size={96} /></div>
          <div className="grid h-90 place-items-center overflow-hidden rounded-panel bg-surface"><HomiePulse key={`b${turn}`} size={96} tone="light" /></div>
        </div>
        <div className="mt-3"><Button variant="secondary" onClick={() => setTurn(turn + 1)}>Play again</Button></div>
      </Demo>
    </Section>
  );
}

function AccountSection() {
  const [problem, setProblem] = useState(false);
  return (
    <Section title="Accounts">
      <Demo name="Expressive heading: emotional moments only"><ScreenHeading expressive sparks title="Find your people">A better roommate experience starts here.</ScreenHeading></Demo>
      <Demo name="About chips: information, not filters"><div className="max-w-md"><AboutChips /></div></Demo>
      <Demo name="Functional heading"><ScreenHeading title="Check your email">Look for a six-digit code.</ScreenHeading></Demo>
      <Demo name="Submit button: ready, working, done, and glass for Google">
        <div className="grid max-w-md gap-3">
          <SubmitButton auth={{ loading: false, finished: false }} onClick={noop}>Continue</SubmitButton>
          <SubmitButton auth={{ loading: true, finished: false }} onClick={noop}>Continue</SubmitButton>
          <SubmitButton auth={{ loading: true, finished: true }} onClick={noop}>Continue</SubmitButton>
          <SubmitButton auth={{ loading: false, finished: false }} onClick={noop} glass icon={<GoogleMark />}>Continue with Google</SubmitButton>
        </div>
      </Demo>
      <Demo name="Problem with the whole request"><div className="max-w-md">
        {/* Behind a button because it scrolls itself into view when it appears. */}
        <Button variant="secondary" onClick={() => setProblem(!problem)}>{problem ? "Hide it" : "Show it"}</Button>
        <FormError message={problem ? "Something went wrong on our side. Please try again." : undefined} />
      </div></Demo>
    </Section>
  );
}

function BrandSection() {
  return (
    <Section title="Brand">
      <Demo name="Logo" row><LogoMark size={64} /><Logo /><Wordmark className="text-display" /><span className="rounded-panel bg-primary p-4"><Wordmark onDark className="text-display" /></span></Demo>
      <Demo name="Colours">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {COLOURS.map(([name, hex, role]) => (
            <li key={name} className="overflow-hidden rounded-panel bg-surface shadow-card">
              <div className="h-20 border-b border-line" style={{ background: `var(--${role})` }} />
              <p className="px-4 pt-2 font-semibold">{name}</p>
              <p className="px-4 pb-3 text-small text-ink-soft">{hex}, {role}</p>
            </li>
          ))}
        </ul>
      </Demo>
      <Demo name="Type">
        <p className="font-display text-hero font-semibold">Outfit for headings</p>
        <p className="mt-2 text-lead">DM Sans for everything you read.</p>
      </Demo>
    </Section>
  );
}

function FoundationSection() {
  return (
    <Section title="Foundations">
      <Demo name="Type scale">
        <ul className="space-y-3">
          {TYPE.map(([c, use]) => <li key={c}><p className={`font-display font-semibold ${c}`}>Better roommates</p><p className="text-small text-ink-soft">{c}: {use}</p></li>)}
        </ul>
      </Demo>
      <Demo name="Spacing">
        <ul className="space-y-2">
          {SPACE.map(([w, px]) => <li key={px} className="flex items-center gap-3 text-small"><span className="w-8 text-ink-soft">{px}</span><span className={`h-4 bg-primary ${w}`} /></li>)}
        </ul>
      </Demo>
      <Demo name="Radii: field, control, panel, card" row>
        {["rounded-field", "rounded-control", "rounded-panel", "rounded-card"].map((r) => <div key={r} className={`size-24 bg-sage ${r}`} />)}
      </Demo>
      <Demo name="Shadows: sticker, card, float, nav" row>
        {["shadow-sticker", "shadow-card", "shadow-float", "shadow-nav"].map((s) => <div key={s} className={`size-24 rounded-panel bg-surface ${s}`} />)}
      </Demo>
      <Demo name="Motion: tap a button to play it"><MotionDemo /></Demo>
      <Demo name="Soft glass: secondary controls on white or mist">
        <div className="flex max-w-md justify-center rounded-panel bg-surface-soft p-6"><span className="glass-soft rounded-full px-6 py-3 font-display font-semibold">Secondary only</span></div>
      </Demo>
      <Demo name="Glass: floating navigation and overlays only">
        <div className="relative h-40 max-w-md overflow-hidden rounded-panel">
          <Photo photo={ROOMS[0].photo} alt="" sizes="448px" className="size-full" fallback={null} />
          <p className="glass absolute inset-x-4 bottom-4 rounded-control px-4 py-3 font-semibold">Readable over any photo</p>
        </div>
      </Demo>
    </Section>
  );
}

function MotionDemo() {
  const [moved, setMoved] = useState(false);
  const [name, setName] = useState<keyof typeof DURATION>("base");
  return (
    <div className="max-w-md">
      <div className="[container-type:inline-size] rounded-full bg-surface-soft p-1">
        <div className="size-11 rounded-full bg-primary transition-transform" style={{ transform: moved ? "translateX(calc(100cqw - 100%))" : "none", transitionDuration: `${DURATION[name]}ms`, transitionTimingFunction: name === "slow" ? EASE.spring : EASE.out }} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(DURATION) as (keyof typeof DURATION)[]).map((d) => <Button key={d} variant="secondary" onClick={() => { setName(d); setMoved(!moved); }}>{d} {DURATION[d]}</Button>)}
      </div>
    </div>
  );
}

function ButtonSection() {
  return (
    <Section title="Buttons">
      {(["primary", "yes", "secondary", "danger", "ghost"] as const).map((v) => (
        <Demo key={v} name={`${v[0].toUpperCase()}${v.slice(1)}: default, icon, loading, disabled`} row>
          <Button variant={v}>Find rooms</Button>
          <Button variant={v} icon={<Send size={18} aria-hidden="true" />}>Send</Button>
          <Button variant={v} loading>Saving</Button>
          <Button variant={v} disabled>Find rooms</Button>
        </Demo>
      ))}
      <Demo name="Large, full width"><Button size="lg" full className="max-w-md">Get started</Button></Demo>
      <Demo name="Icon button: surface, soft, badge, disabled" row>
        <IconButton label="Notifications"><Bell size={21} aria-hidden="true" /></IconButton>
        <IconButton label="Notifications" tone="soft"><Bell size={21} aria-hidden="true" /></IconButton>
        <IconButton label="Filters" badge={3}><SlidersHorizontal size={21} aria-hidden="true" /></IconButton>
        <IconButton label="Notifications" disabled><Bell size={21} aria-hidden="true" /></IconButton>
      </Demo>
      <Demo name="Add button: default, disabled" row>
        <AddButton label="Post"><Plus size={28} strokeWidth={2.6} aria-hidden="true" /></AddButton>
        <AddButton label="Post" disabled><Plus size={28} strokeWidth={2.6} aria-hidden="true" /></AddButton>
      </Demo>
    </Section>
  );
}

function ChipSection() {
  const [food, setFood] = useState<LifestyleId[]>(["veg"]);
  const [musts, setMusts] = useState<LifestyleId[]>(["veg", "smokefree", "quiet"]);
  return (
    <Section title="Chips">
      <Demo name="Icon set">
        <ul className="flex flex-wrap gap-2">{ICON_NAMES.map((n) => <li key={n} title={n} className="grid size-14 place-items-center rounded-control bg-surface shadow-sticker"><LifestyleIcon name={n} size={32} /></li>)}</ul>
      </Demo>
      <Demo name="Languages merge into one chip"><LifestyleChips ids={["gujarati", "hindi", "english"]} /></Demo>
      <Demo name="Lifestyle stickers"><LifestyleChips ids={["wfh", "quiet", "veg", "early", "chai", "gujarati", "pets", "night"]} /></Demo>
      <Demo name="Shared with you"><LifestyleChips shared ids={["veg", "gujarati", "early"]} /></Demo>
      <Demo name="Small"><LifestyleChips size="sm" ids={["tidy", "cooks", "social"]} /></Demo>
      <Demo name="Lifestyle tiles: several answers"><h3 id="tiles-many" className="sr-only">What do you eat?</h3><div className="max-w-86"><LifestyleTiles labelledBy="tiles-many" mode="multiple" options={FOOD_OPTIONS} value={food} onChange={setFood} /></div></Demo>
      <Demo name="Lifestyle tiles: one answer"><h3 id="tiles-one" className="sr-only">Pick one</h3><div className="max-w-86"><LifestyleTiles labelledBy="tiles-one" mode="single" options={FOOD_OPTIONS.slice(0, 2)} value={food.slice(0, 1)} onChange={setFood} /></div></Demo>
      <Demo name="Choice tiles: one answer, words only"><OccupationDemo /></Demo>
      <Demo name="One short answer"><DistanceDemo /></Demo>
      <Demo name="Any of a few short answers"><WorkDemo /></Demo>
      <Demo name="Multi-select"><ChipSelect legend="What do you eat?" hint="Pick all that fit" options={FOOD} value={food} onChange={setFood} /></Demo>
      <Demo name="Multi-select with a limit"><ChipSelect legend="Your must-haves" hint={`${musts.length} of 3 picked`} options={["veg", "smokefree", "quiet", "tidy", "pets"]} value={musts} onChange={setMusts} max={3} /></Demo>
      <Demo name="Disabled"><ChipSelect legend="Sleep" options={["early", "night"]} value={["early"]} onChange={noop} disabled /></Demo>
    </Section>
  );
}

function InputSection() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [code, setCode] = useState("");
  const [budget, setBudget] = useState<[number, number]>([700, 1200]);
  const [view, setView] = useState("swipe");
  return (
    <Section title="Inputs">
      <div className="grid gap-6 md:grid-cols-2">
        <TextField label="First name" placeholder="What should homies call you?" hint="Shown on your profile" autoComplete="off" />
        <TextField label="Email" type="email" icon={<Mail size={20} />} placeholder="you@example.com" autoComplete="off" />
        <TextField label="Email" type="email" defaultValue="aarav@" error="Add the rest of your email" autoComplete="off" />
        <TextField label="School email" type="email" defaultValue="aarav@example.com" success="Looks good" autoComplete="off" />
        <TextField label="City" defaultValue="Brampton" disabled />
        <TextField label="School or workplace" optional autoComplete="off" />
        <BirthdayDemo />
        <DateField label="Date with an error" value="2002-05-14" onChange={noop} error="Check the date, especially the year." />
        <SelectField label="City or province" defaultValue="brampton"><option value="brampton">Brampton</option><option value="toronto">Toronto</option></SelectField>
        <PasswordField label="Password" hint="At least 8 characters" autoComplete="off" />
        <PasswordField label="Password with a link" reserve autoComplete="off" aside={<Link href="/forgot-password" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-2">Forgot password?</Link>} />
      </div>
      <Demo name="Search bar: live, filled, disabled">
        <div className="grid gap-3 md:grid-cols-2">
          <SearchBar label="Search rooms" placeholder="Area, type or keyword" value={search} onChange={setSearch} />
          <SearchBar label="Search rooms, filled example" placeholder="" value="Brampton" onChange={noop} />
          <SearchBar label="Search rooms, disabled example" placeholder="Area, type or keyword" value="" onChange={noop} disabled />
        </div>
      </Demo>
      <div className="grid gap-6 md:grid-cols-2">
        <OtpInput label="Enter your code" value={code} onChange={setCode} />
        <OtpInput label="Wrong code" value="482910" onChange={noop} error="That code didn't work. Check it and try again." />
        <OtpInput label="Right code" value="482913" onChange={noop} success="Code accepted" />
        <OtpInput label="Disabled" value="48" onChange={noop} disabled />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <RangeSlider label="Budget" min={BUDGET_MIN} max={BUDGET_MAX} value={budget} onChange={setBudget} format={money} />
        <RangeSlider label="Budget, disabled" min={BUDGET_MIN} max={BUDGET_MAX} value={[600, 1500]} onChange={noop} format={money} disabled />
        <CitySearch label="City, with suggestions" text={city} onText={setCity} onPick={(id) => setCity(areaOf(id)!.name)} />
        <CitySearch label="City, with an error" text="Somewhere" onText={noop} onPick={noop} error="Pick a city from the list." />
      </div>
      <Demo name="Segmented control"><Segmented label="View" value={view} onChange={setView} options={[{ value: "swipe", label: "Swipe" }, { value: "list", label: "List" }]} /></Demo>
    </Section>
  );
}

function OverlaySection() {
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [install, setInstall] = useState(false);
  const [mode, setMode] = useState<InstallMode>("ios");
  return (
    <Section title="Overlays">
      <Demo name="Bottom sheet (dialog from 768px)" row><Button variant="secondary" onClick={() => setSheet(true)}>Open sheet</Button></Demo>
      <Demo name="Add to Home Screen sheet" row>
        {INSTALL.map((i) => <Button key={i.mode} variant="secondary" onClick={() => { setMode(i.mode); setInstall(true); }}>{i.label}</Button>)}
      </Demo>
      <Demo name="Toast: info, success, error, with action">
        <div className="grid gap-3">
          <Toast text="New homies near you tomorrow" />
          <Toast tone="success" text="Profile updated" />
          <Toast tone="error" text="That didn't save. Try again." />
          <Toast text="Passed on Rohit" action={{ label: "Undo", onClick: noop }} />
        </div>
        <Button variant="secondary" className="mt-4" onClick={() => toast({ text: "Hello from the style guide", action: { label: "Nice", onClick: noop } })}>Show a live toast</Button>
      </Demo>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="House rules" footer={<Button full onClick={() => setSheet(false)}>Sounds good</Button>}>
        <p>Drag the handle down, tap outside or press Escape to close. The page behind stays still.</p>
      </BottomSheet>
      <InstallSheet open={install} onClose={() => setInstall(false)} preview={mode} />
    </Section>
  );
}

function FeedbackSection() {
  return (
    <Section title="Feedback">
      <Demo name="Skeletons">
        <div className="grid gap-6 sm:grid-cols-2"><div className="h-100"><SwipeCardSkeleton /></div><RoomCardSkeleton /></div>
      </Demo>
      <Demo name="Couldn't load">
        <div className="rounded-card bg-surface shadow-card"><EmptyState art={<ChaiSketch still className="w-52" />} title="We couldn't load your homies" body="Check your connection and try again." action={<Button>Try again</Button>} /></div>
      </Demo>
      <Demo name="Empty state">
        <div className="rounded-card bg-surface shadow-card"><EmptyState title="No saved rooms yet" body="Tap the bookmark on a room to keep it here." action={<Button>Browse rooms</Button>} /></div>
      </Demo>
    </Section>
  );
}

const EXTRA_LOOKS: HomieLook[] = [
  { face: "oval", expression: "smile", skin: "#dcae86", hair: "hijab", hairColor: "#5a8f8a", outfit: "crew", top: "#46726e", backdrop: "#ffe4d6", turn: 4, softBrows: true },
  { face: "heart", expression: "smirk", skin: "#6f452c", hair: "braid", hairColor: "#1a1210", outfit: "kurta", top: "#c7803b", backdrop: "#cfe8e4", turn: -5, earrings: true, softBrows: true },
  { face: "square", expression: "calm", skin: "#e6be98", hair: "bob", hairColor: "#5b3524", outfit: "collar", top: "#b4573f", backdrop: "#cbded3", turn: 5, glasses: "#052b20", softBrows: true },
];

function PhotoSection() {
  const frames: [string, string | undefined][] = [
    ["Normal", "/mock/room-desk.jpg"], ["Tall photo", "/mock/homie-meadow.jpg"], ["Very tall", "/mock/test-tall.jpg"],
    ["Very wide", "/mock/test-wide.jpg"], ["Tiny", "/mock/test-tiny.jpg"], ["Broken link", "/mock/missing.jpg"], ["No photo", undefined],
  ];
  return (
    <Section title="Photos">
      <Demo name="Any size, same frame. Extreme shapes show whole on a blurred copy">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {frames.map(([name, src]) => (
            <li key={name}>
              <Photo photo={src ? { src } : undefined} alt={name} sizes="240px" className="aspect-[4/3] rounded-panel" fallback={<HomieArt look={ME.look} className="size-full" />} />
              <p className="mt-2 text-small font-semibold">{name}</p>
            </li>
          ))}
        </ul>
      </Demo>
      <Demo name="Illustrated fallbacks">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {[ME.look, ...HOMIES.map((h) => h.look), ...EXTRA_LOOKS].map((look, i) => <li key={i}><HomieArt look={look} className="aspect-square w-full rounded-panel" /></li>)}
        </ul>
      </Demo>
    </Section>
  );
}

function RequestSection() {
  return (
    <Section title="Requests">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Demo name="To answer: ending soon"><IncomingRequestCard request={INCOMING_REQUESTS[0]} /></Demo>
        <Demo name="To answer: plenty of time"><IncomingRequestCard request={INCOMING_REQUESTS[1]} /></Demo>
        {SENT_REQUESTS.map((r) => <Demo key={r.id} name={`Sent: ${r.status}`}><SentRequestRow request={r} /></Demo>)}
      </div>
    </Section>
  );
}

function StorySection() {
  return <Section title="Stories"><div className="max-w-107"><StoryCard story={STORIES[0]} /></div></Section>;
}

function MenuSection() {
  const room = ROOMS[0];
  return (
    <Section title="Menus and galleries">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Demo name="Rows of actions">
          <MenuGroup>
            <MenuRow icon={<Bookmark size={21} aria-hidden="true" />} title="A page" note="With a note and a count" badge={2} badgeLabel="new" href="/me/saved" />
            <MenuRow danger icon={<Trash2 size={21} aria-hidden="true" />} title="Something that can't be undone" onClick={() => {}} />
          </MenuGroup>
        </Demo>
        <Demo name="Several photos"><Gallery photos={ROOMS.slice(0, 3).flatMap((r) => (r.photo ? [r.photo] : []))} name={room.title} /></Demo>
      </div>
    </Section>
  );
}

function HomieSection() {
  const deck = useDeck(HOMIES);
  const yes = { label: "Homie", icon: <Hand size={22} aria-hidden="true" /> };
  return (
    <Section title="Homie cards">
      <Demo name="Match score: on a full profile only" row>
        <MatchScore value={94} /><MatchScore value={71} />
      </Demo>
      <Demo name="Avatars: photo, or illustration if there is none" row>{HOMIES.map((h) => <Avatar key={h.id} person={h} size={64} />)}</Demo>
      <Demo name="Nobody: someone without a photo" row>{["Aarav", "Bela", "Chandni"].map((name) => <Avatar key={name} person={{ name }} size={64} />)}<Avatar person={{ name: "" }} size={64} />{["Aarav", "Bela", "Chandni"].map((name) => <div key={name} className="h-48 w-32 overflow-hidden rounded-panel"><Nobody name={name} high /></div>)}</Demo>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <Demo name="Live deck: drag, tap or use arrow keys">
          <div className="h-150 overflow-x-clip px-1">
            <SwipeDeck label="Example homies" deck={deck} yes={yes} onSwiped={noop} renderCard={(h) => <HomieSwipeCard homie={h} />}
              empty={<EmptyState title="Deck finished" body="Undo, or start again." action={<Button onClick={() => deck.reset()}>Start again</Button>} />} />
          </div>
        </Demo>
        <div className="space-y-8">
          <Demo name="A real person who has only said a little"><div className="h-120"><HomieSwipeCard homie={SPARSE} mine={["hindi"]} /></div></Demo>
          <Demo name="A labelled sample"><div className="h-120"><HomieSwipeCard homie={{ ...HOMIES[0], sample: true }} /></div></Demo>
          <Demo name="Actions: nothing to undo"><SwipeActions yes={yes} canUndo={false} /></Demo>
          <Demo name="Actions: deck finished"><SwipeActions yes={yes} canUndo disabled /></Demo>
        </div>
      </div>
    </Section>
  );
}

const SAID: Bubble[] = [
  { id: "1", seq: 1, mine: false, text: "Hey! Saw you're in Brampton too", photo: null, at: "2026-12-24T18:05:00" },
  { id: "2", seq: 2, mine: true, text: "Yes! Near Bramalea.", photo: null, at: "2026-12-24T18:06:00" },
  { id: "3", seq: 3, mine: false, text: "The owner wants a deposit by e-transfer today", photo: null, at: "2026-12-25T09:12:00" },
  { id: "4", seq: 4, mine: true, text: null, photo: "/mock/room-sunny.jpg", at: "2026-12-25T09:20:00" },
  { id: "5", seq: null, mine: true, text: "Let's go see it first", photo: null, at: "2026-12-25T09:21:00", state: "failed" },
];

const MATCHED = { homie: HOMIES[0], chat: "/chats/sample-diya" }, YES = { ...MATCHED, room: { title: "Sunny room near Sheridan", mine: false } };
function ChatSection() {
  const toast = useToast();
  const [match, setMatch] = useState<"match" | "room" | null>(null);
  const [safety, setSafety] = useState(false);
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  // Days are counted from today, which is only known in the browser.
  const here = useSyncExternalStore(() => noop, () => true, () => false);
  return (
    <Section title="Chats">
      <Demo name="It's a match, and the safety sheet" row>
        <Button variant="secondary" onClick={() => setMatch("match")}>Show the match moment</Button>
        <Button variant="secondary" onClick={() => setMatch("room")}>Show a room request with a yes</Button>
        <Button variant="secondary" onClick={() => setSafety(true)}>Unmatch, block or report</Button>
      </Demo>
      <Demo name="Messages: grouped, by day, a photo, a money reminder, not sent">
        <div className="max-w-107 rounded-panel border border-line p-4"><ol>{here && <Bubbles bubbles={SAID} onPhoto={noop} onRetry={noop} onRemove={noop} />}</ol></div>
      </Demo>
      <Demo name="Message box: grows as you type"><div className="max-w-107"><Composer name="Diya" text={text} onText={setText} onSend={() => { setText(""); toast({ text: "Nothing is sent from here." }); }} onPhoto={noop} boxRef={box} /></div></Demo>
      <MatchMoment moment={match === "room" ? YES : match ? MATCHED : null} me={{}} onClose={() => setMatch(null)} />
      <SafetySheet open={safety} onClose={() => setSafety(false)} person={{ id: "example", name: "Diya" }} match="example" onGone={noop} />
    </Section>
  );
}

function RoomSection() {
  const [saved, setSaved] = useState(["r2"]);
  const deck = useDeck(ROOMS);
  const save = (id: string) => ({ saved: saved.includes(id), onSave: () => setSaved(saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]) });
  return (
    <Section title="Room cards">
      <Demo name="Room card: default, saved, whole unit (no match score)">
        <div className="grid gap-6 md:grid-cols-3">
          {[ROOMS[0], ROOMS[1], ROOMS[3]].map((r) => <RoomCard key={r.id} room={r} onOpen={noop} {...save(r.id)} />)}
        </div>
      </Demo>
      <Demo name="Room swipe card">
        <div className="h-150 max-w-105 overflow-x-clip px-1">
          <SwipeDeck label="Example rooms" deck={deck} yes={{ label: "Request", icon: <Send size={20} aria-hidden="true" /> }} onSwiped={noop}
            renderCard={(r) => <RoomSwipeCard room={r} {...save(r.id)} />}
            empty={<EmptyState title="Deck finished" body="Undo, or start again." action={<Button onClick={() => deck.reset()}>Start again</Button>} />} />
        </div>
      </Demo>
    </Section>
  );
}

function HappeningSection() {
  return (
    <Section title="Happening near you">
      <Demo name="Ticker: phones and tablets"><HappeningTicker items={HAPPENINGS} busy={false} onOpen={noop} className="flex w-full max-w-105" /></Demo>
      <Demo name="Feed: sample, loading, empty">
        <div className="grid items-start gap-6 md:grid-cols-3">
          <HappeningCard items={HAPPENINGS} sample onOpen={noop} /><HappeningCard sample onOpen={noop} /><HappeningCard items={[]} sample={false} onOpen={noop} />
        </div>
      </Demo>
      <Demo name="Blue tick offer, search summary">
        <div className="grid items-start gap-6 md:grid-cols-2">
          <VerifyPromo />
          <SearchSummary filters={NO_FILTERS} moveIn="Feb 1" edit={<Button variant="ghost">Edit filters</Button>} />
        </div>
      </Demo>
    </Section>
  );
}

function NavSection() {
  return (
    <Section title="Navigation">
      <Demo name="Bottom tab bar, up to 1023px"><div className="max-w-107"><TabBar inline active="/homies" /></div></Demo>
      <Demo name="Neighbourhood, behind Homies and Rooms from 768px"><div className="h-120 w-full overflow-hidden"><Neighbourhood inline /></div></Demo>
      <Demo name="Sidebar, from 1024px"><Sidebar inline active="/rooms" onPost={noop} /></Demo>
    </Section>
  );
}

function OccupationDemo() {
  const [value, setValue] = useState<(typeof OCCUPATIONS)[number]["id"] | null>("student");
  return <><h3 id="tiles-words" className="sr-only">What do you do?</h3><div className="max-w-86"><ChoiceTiles labelledBy="tiles-words" options={OCCUPATIONS} value={value} onChange={setValue} /></div></>;
}

function BirthdayDemo() {
  const [value, setValue] = useState("");
  return <DateField label="Date of birth" value={value} onChange={setValue} hint="We only show your age." />;
}

function DistanceDemo() {
  const [km, setKm] = useState(10);
  return <PillChoice legend="Distance" hint="From the centre of Brampton" value={km} onChange={setKm} options={[{ value: 0, label: "Brampton only" }, { value: 10, label: "10 km" }, { value: 25, label: "25 km" }]} />;
}

function WorkDemo() {
  const [value, setValue] = useState(["out"]);
  return <PillSelect legend={HABITS[0].homie} hint="Pick any that suit you" options={HABITS[0].options} value={value} onChange={setValue} />;
}
