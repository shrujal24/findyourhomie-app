"use client";

import { ChevronRight, CircleHelp, ClipboardPaste, MapPin, Minus, Plus, TrainFront } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { RoomCard } from "@/components/cards/room-cards";
import { ChoiceTiles, FIELD } from "@/components/onboarding/basics";
import { CitySearch } from "@/components/onboarding/city-search";
import { Confetti } from "@/components/onboarding/confetti";
import { Step, Tick } from "@/components/onboarding/step";
import { buttonClass } from "@/components/ui/button";
import { ChipSelect, PillChoice, PillSelect } from "@/components/ui/chips";
import { Skeleton } from "@/components/ui/feedback";
import { DateField, TextArea, TextField } from "@/components/ui/fields";
import { PhotoGrid, usePicker } from "@/components/ui/photo-picker";
import { ShareButton } from "@/components/ui/share-button";
import { cn } from "@/lib/cn";
import { money } from "@/lib/filters";
import { HABITS, type Habits } from "@/lib/habits";
import { LANGUAGE_NAMES, type LanguageId } from "@/lib/languages";
import { FOOD } from "@/lib/lifestyle";
import { newId } from "@/lib/new-id";
import type { SaidGender, Stay, When } from "@/lib/onboarding/questions";
import { today } from "@/lib/onboarding/questions";
import { areaOf } from "@/lib/places";
import { addRoomPhoto, dropRoomPhoto, publishRoom } from "@/lib/room-actions";
import { withPost } from "@/lib/read-post";
import { toRoom, type RoomRow } from "@/lib/room-view";
import { ABOUT_MAX, FEATURES, fileSrc, firstGap, isWholeKind, KINDS, kindOf, PEOPLE_MAX, PLACE_MAX, readDraft, ROOM_PHOTOS, RULES, rowOf, startTitle, STAY_NAMES, stepsFor, TITLE, wrongIn, type PublishResult, type RoomDraft, type RoomStep } from "@/lib/rooms";
import house from "../../../designs/05-forest/assets/clay/house.png";
import { PastePost } from "./paste-post";

const TITLES: Record<RoomStep, string> = { type: "What are you\nrenting out?", place: "Where is it?", details: "The details", photos: "Show it off", household: "Who lives\nthere now?", preview: "Ready to post?" };
const HINTS: Partial<Record<RoomStep, string>> = {
  place: "Your exact address stays private. You share it in a chat, when you're ready.", photos: "Bright, tidy and honest works best. The first photo is the cover.", household: "This is how we match people to your home. Skip anything you'd rather not say.",
};
const NAMES: Record<RoomStep, string> = { type: "Kind of place", place: "Place", details: "Details", photos: "Photos", household: "Household", preview: "Preview" };
const WHENS: { id: When; label: string }[] = [{ id: "soon", label: "It's free now" }, { id: "date", label: "From a date" }, { id: "flexible", label: "I'm flexible" }];
const STAYS = (Object.keys(STAY_NAMES) as Stay[]).map((id) => ({ id, label: STAY_NAMES[id] }));
const GENDERS: { id: SaidGender; label: string }[] = [{ id: "woman", label: "Women" }, { id: "man", label: "Men" }, { id: "nonbinary", label: "Non-binary people" }];
const LANGUAGES = (Object.keys(LANGUAGE_NAMES) as LanguageId[]).map((id) => ({ id, label: LANGUAGE_NAMES[id] }));
const PROBLEMS: Record<Exclude<PublishResult, { ok: true }>["problem"] | "offline", string> = {
  profile: "Add your name and birthday to your profile first.", too_many: "You can have 10 listings. Delete one you don't need, then try again.", suspended: "Your account is paused, so you can't post rooms.",
  signed_out: "You've been signed out. Your listing is still here. Log in and it will be waiting.", unavailable: "We couldn't save that. Your listing is still here, so please try again.", offline: "You're offline. Your listing is still here. Try again once you're connected.",
};

type Props = { who: string; start: RoomDraft; /** An existing listing, rather than a new one. */ changing?: boolean };
const never = () => () => {};

/** Post a room in six steps, or change a listing. What someone has typed is only known on their phone, so it waits for that. */
export function PostRoom(props: Props) {
  const here = useSyncExternalStore(never, () => true, () => false);
  return here ? <Wizard {...props} /> : <WizardSkeleton />;
}

/** An unfinished listing stays on this phone, so nobody starts over after a call or a refresh. */
const keyOf = (who: string) => `fyh-room-${who}`;
function recall(who: string, start: RoomDraft): RoomDraft {
  const fresh = { ...start, id: newId() };
  try { const kept = localStorage.getItem(keyOf(who)); return kept ? readDraft(JSON.parse(kept), fresh) : fresh; } catch { return fresh; }
}
function remember(who: string, draft: RoomDraft | null) {
  try { if (draft) localStorage.setItem(keyOf(who), JSON.stringify(draft)); else localStorage.removeItem(keyOf(who)); } catch { /* Private browsing can refuse. The draft then lasts until the page closes. */ }
}

function Wizard({ who, start, changing = false }: Props) {
  const router = useRouter(), params = useSearchParams(), form = useRef<HTMLDivElement>(null), id = useId();
  const [draft, setDraft] = useState(() => (changing ? start : recall(who, start)));
  const [city, setCity] = useState(() => areaOf(draft.city)?.name ?? "");
  const [tried, setTried] = useState<RoomStep | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<keyof typeof PROBLEMS | null>(null);
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);
  // After pasting a post: what each step still has to settle. Continue then goes only to steps with something to answer.
  const [asks, setAsks] = useState<Partial<Record<RoomStep, string>> | null>(null);
  const patch = (change: Partial<RoomDraft>) => { setDraft((d) => ({ ...d, ...change })); setProblem(null); setTouched(true); };

  useEffect(() => { if (!changing && touched && !done) remember(who, draft); }, [changing, touched, done, who, draft]);
  useEffect(() => () => setSaving(false), []);
  // Next keeps this page alive but hidden. Leaving after posting makes the next visit start a new listing.
  // Only leaving may do that: posting refreshes the page's data, so a new `start` arrives while "Your room is live" is up.
  const newest = useRef(start);
  useEffect(() => { newest.current = start; }, [start]);
  useEffect(() => (done ? () => { const next = newest.current; setDone(false); setDraft({ ...next, id: newId() }); setCity(areaOf(next.city)?.name ?? ""); setTried(null); setTouched(false); setAsks(null); } : undefined), [done]);

  const picker = usePicker({ paths: draft.photos, srcOf: (path) => fileSrc("room-photo", path), max: ROOM_PHOTOS, upload: addRoomPhoto, onPaths: (photos) => patch({ photos }), onGone: (path) => void dropRoomPhoto(path).catch(() => {}) });

  const steps = stepsFor(draft.kind), gap = firstGap(draft), last = steps.indexOf("preview");
  // The address can name any step, but never one past something that is missing.
  const asked = steps.indexOf((params.get("step") ?? (changing ? "preview" : "type")) as RoomStep);
  const at = Math.min(Math.max(0, asked), gap ? steps.indexOf(gap) : last), step = steps[at];
  const wrong = wrongIn(step, draft), show = tried === step ? wrong : undefined, say = (field: string) => (show?.field === field ? show.message : undefined);
  const uploading = step === "photos" && picker.busy, failed = step === "photos" && picker.items.some((i) => i.state === "failed");
  // Came here from the last step to change one thing, so Continue goes back there.
  const detour = params.get("back") === "1";

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  const open = (next: RoomStep, back = false) => { window.history.pushState(null, "", `?${new URLSearchParams({ ...(changing ? { id: draft.id } : {}), step: next, ...(back ? { back: "1" } : {}) })}`); };
  const pasting = !changing && params.get("paste") === "1";
  const paste = (on: boolean) => window.history.replaceState(null, "", on ? "?paste=1" : window.location.pathname);
  const nextFor = (d: RoomDraft, left: Partial<Record<RoomStep, string>>) => stepsFor(d.kind).find((s) => s !== "preview" && (left[s] || wrongIn(s, d))) ?? "preview";
  const titled = (d: RoomDraft) => (d.title ? d : { ...d, title: startTitle(d) });
  const leave = () => (at === 0 || (changing && !detour && step === "preview") ? router.push(changing ? "/me/listings" : "/rooms") : window.history.length > 1 ? window.history.back() : open(steps[at - 1]));

  function next() {
    if (wrong || uploading || failed) {
      setTried(step);
      return requestAnimationFrame(() => {
        const part = form.current?.querySelector<HTMLElement>(`[data-part=${wrong?.field}]`), field = part?.querySelector<HTMLElement>("input, textarea, button");
        part?.scrollIntoView({ block: "center", behavior: "instant" });
        field?.focus({ preventScroll: true });
      });
    }
    setTried(null);
    if (step === "preview") return void publish();
    const left = asks && { ...asks, [step]: undefined }, following = left && !detour ? nextFor(draft, left) : steps[at + 1];
    if (left) setAsks(left);
    // Suggests a title once there is enough to go on. It's only a start: they can write their own.
    if (following === "preview" && !draft.title) patch({ title: startTitle(draft) });
    if (detour) window.history.back(); else open(following);
  }
  async function publish() {
    if (!navigator.onLine) return setProblem("offline");
    setSaving(true);
    const answer = await publishRoom(draft, changing).catch(() => ({ ok: false, problem: "unavailable" }) as const);
    if (!answer.ok) { setSaving(false); return setProblem(answer.problem); }
    if (changing) return router.push("/me/listings");
    remember(who, null);
    setSaving(false);
    setDone(true);
  }

  const nudge = tried === step ? (uploading ? "Hold on, your photos are still uploading." : failed ? "One photo didn't upload. Try it again, or remove it." : wrong?.message) : undefined;
  if (done) return <Posted draft={draft} />;
  return (
    <>
    <PastePost
      open={pasting} onClose={() => paste(false)} fill={(read) => withPost(draft, read)}
      onUse={(read) => {
        const filled = titled(withPost(draft, read));
        patch(filled); setCity(areaOf(filled.city)?.name ?? ""); setTried(null); setAsks(read.asks); paste(false); open(nextFor(filled, read.asks));
      }}
    />
    <Step
      key={step} title={TITLES[step]} hint={HINTS[step]} progress={Math.round(((at + 1) / steps.length) * 100)} onBack={leave} onContinue={next} ready={!wrong && !uploading && !failed} nudge={nudge} saving={saving}
      label={step === "preview" ? (changing ? "Save changes" : "Post my room") : detour ? "Done" : "Continue"} bar="Listing"
      problem={problem ? { message: PROBLEMS[problem], action: problem === "profile" ? { href: "/onboarding/about?from=post", label: "Add them" } : problem === "signed_out" ? { href: "/log-in", label: "Log in" } : undefined } : undefined}
    >
      {({ labelledBy }) => (
        <div ref={form} className="grid grid-cols-1 gap-8">
          {asks?.[step] && <p className="flex gap-3 rounded-panel bg-surface-soft p-4"><CircleHelp size={22} className="mt-1 shrink-0 text-primary" aria-hidden="true" />{asks[step]}</p>}
          {step === "type" && !changing && (
            <button type="button" onClick={() => paste(true)} className="-mb-2 flex min-h-16 items-center gap-4 rounded-panel bg-sage/50 p-3 text-left transition duration-fast active:scale-[0.98]">
              <span className="grid size-11 shrink-0 place-items-center rounded-control bg-surface text-primary shadow-sticker"><ClipboardPaste size={22} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block font-bold tracking-tight">Already have a post?</span><span className="block text-small">Paste from WhatsApp, Facebook</span></span><ChevronRight size={20} className="shrink-0" aria-hidden="true" />
            </button>
          )}
          {step === "type" && (
            <div data-part="kind" role="radiogroup" aria-labelledby={labelledBy} className="grid gap-3">
              {KINDS.map((k) => {
                const on = draft.kind === k.id;
                return (
                  <label key={k.id} className={cn("relative flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-panel border-2 px-4 py-2 transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink active:scale-[0.98]", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}>
                    <input type="radio" name={`${id}k`} checked={on} onChange={() => patch({ kind: k.id })} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
                    <span className="pointer-events-none"><span className="block font-bold tracking-tight">{k.label}</span><span className="block text-small text-ink-soft">{k.note}</span></span><Tick on={on} small className="pointer-events-none" />
                  </label>
                );
              })}
              {isWholeKind(draft.kind) && <p className="animate-rise rounded-panel bg-surface-soft p-4 text-small">Whole places follow Canada&apos;s human rights rules. We won&apos;t ask who you&apos;d like, and requests won&apos;t show anyone&apos;s age, food, languages or lifestyle.</p>}
            </div>
          )}

          {step === "place" && (
            <>
              <div data-part="city"><CitySearch label="City" text={city} error={say("city")} onText={(text) => { setCity(text); patch({ city: areaOf(text.trim().toLowerCase().replace(/ /g, "-"))?.id ?? null }); }} onPick={(picked) => { setCity(areaOf(picked)!.name); patch({ city: picked }); }} /></div>
              <div data-part="area"><TextField label="Neighbourhood" optional className={FIELD} icon={<MapPin size={22} className="text-primary" />} placeholder="Bramalea" hint="No street or unit number, please." enterKeyHint="next" maxLength={PLACE_MAX} value={draft.area} onChange={(e) => patch({ area: e.target.value })} error={say("area")} /></div>
              <div data-part="transit"><TextField label="Closest transit" optional className={FIELD} icon={<TrainFront size={22} className="text-primary" />} placeholder="8 min walk to Bramalea GO" enterKeyHint="done" maxLength={PLACE_MAX} value={draft.transit} onChange={(e) => patch({ transit: e.target.value })} error={say("transit")} /></div>
            </>
          )}

          {step === "details" && (
            <>
              <div data-part="price"><Dollars label="Rent a month" placeholder="850" value={draft.price} onChange={(price) => patch({ price })} error={say("price")} /></div>
              <label className="-mt-4 flex min-h-12 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" checked={draft.utilities} onChange={(e) => patch({ utilities: e.target.checked })} className="size-6 accent-(--primary)" />Utilities are included</label>
              <div data-part="deposit"><Dollars label="Deposit" optional placeholder="850" value={draft.deposit} onChange={(deposit) => patch({ deposit })} error={say("deposit")} hint="In Ontario, a rent deposit can't be more than one month's rent." /></div>
              <div data-part="when"><h2 id={`${id}w`} className="mb-2 font-bold">When is it free?</h2><ChoiceTiles options={WHENS} value={draft.moving.when} onChange={(when) => patch({ moving: { ...draft.moving, when } })} labelledBy={`${id}w`} />{say("when") && <Wrongly>{say("when")}</Wrongly>}
                {draft.moving.when === "date" && <div data-part="date" className="mt-4 animate-rise"><DateField label="Free from" className={FIELD} min={today()} value={draft.moving.date} onChange={(date) => patch({ moving: { ...draft.moving, date } })} error={say("date")} /></div>}
              </div>
              <div data-part="stay"><h2 id={`${id}s`} className="mb-2 font-bold">Length of stay</h2><ChoiceTiles options={STAYS} value={draft.moving.stay} onChange={(stay) => patch({ moving: { ...draft.moving, stay } })} labelledBy={`${id}s`} />{say("stay") && <Wrongly>{say("stay")}</Wrongly>}</div>
              <PillSelect legend="What's included?" hint="Pick any that apply" options={FEATURES} value={draft.features} onChange={(v) => patch({ features: FEATURES.map((f) => f.id).filter((f) => v.includes(f)) })} />
            </>
          )}

          {step === "photos" && <div data-part="photos"><PhotoGrid picker={picker} max={ROOM_PHOTOS} labelledBy={labelledBy} /><p className="mt-4 text-small text-ink-soft">{picker.items.length} of {ROOM_PHOTOS}. Try the room, the kitchen, the bathroom and the front of the building, without the street number.</p></div>}

          {step === "household" && (
            <>
              <div data-part="people">
                <h2 id={`${id}p`} className="mb-2 font-bold">People living there, not counting the new homie</h2>
                <div role="group" aria-labelledby={`${id}p`} className="flex items-center gap-4">
                  <Round label="One fewer" disabled={(draft.people ?? 0) <= 1} onClick={() => patch({ people: (draft.people ?? 2) - 1 })}><Minus size={22} aria-hidden="true" /></Round>
                  <output aria-live="polite" className="w-12 text-center font-display text-heading font-semibold tabular-nums">{draft.people ?? "–"}</output>
                  <Round label="One more" disabled={(draft.people ?? 0) >= PEOPLE_MAX} onClick={() => patch({ people: (draft.people ?? 0) + 1 })}><Plus size={22} aria-hidden="true" /></Round>
                </div>
                {say("people") && <Wrongly>{say("people")}</Wrongly>}
              </div>
              <PillSelect legend="Who are they?" hint="Only used for filters, never shown on your listing" options={GENDERS} value={draft.genders} onChange={(v) => patch({ genders: GENDERS.map((g) => g.id).filter((g) => v.includes(g)) })} />
              <ChipSelect legend="What do people eat at home?" options={FOOD} value={draft.food} onChange={(food) => patch({ food })} />
              <PillSelect legend="Languages at home" hint="Pick any that you hear often" options={LANGUAGES} value={draft.languages} onChange={(v) => patch({ languages: LANGUAGES.map((l) => l.id).filter((l) => v.includes(l)) })} />
              {HABITS.map(({ id: habit, label, options }) => <PillChoice key={habit} legend={label} options={options.map((o) => ({ value: o.id as string, label: o.label }))} value={draft.habits[habit] ?? ""} onChange={(v) => patch({ habits: { ...draft.habits, [habit]: v } as Habits })} />)}
              <PillSelect legend="House rules" hint="Pick any you keep to" options={RULES} value={draft.rules} onChange={(v) => patch({ rules: RULES.map((r) => r.id).filter((r) => v.includes(r)) })} />
            </>
          )}

          {step === "preview" && (
            <>
              <div data-part="title"><TextField label="Title" className={FIELD} maxLength={TITLE.max} enterKeyHint="next" value={draft.title} onChange={(e) => patch({ title: e.target.value })} error={say("title")} /></div>
              <div data-part="about"><h2 id={`${id}a`} className="mb-2 font-bold">Tell people about it <span className="text-small font-normal">(optional)</span></h2><TextArea aria-labelledby={`${id}a`} rows={4} placeholder="What's the room like? What's a normal week at home?" value={draft.about} onChange={(about) => patch({ about })} max={ABOUT_MAX} error={say("about")} /></div>
              <section aria-label="How people will see it"><h2 className="mb-3 font-bold">How people will see it</h2><div inert><RoomCard room={toRoom(asRow(draft), null)} saved={false} onSave={() => {}} onOpen={() => {}} /></div></section>
              <ul className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">
                {steps.slice(0, -1).map((s) => <li key={s}><button type="button" onClick={() => open(s, true)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left transition hover:bg-surface-soft active:bg-surface-soft focus-visible:-outline-offset-3"><span className="shrink-0 font-semibold">{NAMES[s]}</span><span className="min-w-0 flex-1 truncate text-right text-small text-ink-soft">{summary(s, draft)}</span><ChevronRight size={19} className="shrink-0 text-ink-soft" aria-hidden="true" /></button></li>)}
              </ul>
            </>
          )}
        </div>
      )}
    </Step>
    </>
  );
}

const asRow = (d: RoomDraft) => ({ ...rowOf(d), id: d.id, status: "active", created_at: "" }) as unknown as RoomRow;

function summary(step: RoomStep, d: RoomDraft) {
  switch (step) {
    case "type": return kindOf(d.kind)?.label;
    case "place": return [d.area.trim(), areaOf(d.city)?.name].filter(Boolean).join(", ");
    case "details": return [d.price && money(d.price), d.moving.stay && STAY_NAMES[d.moving.stay]].filter(Boolean).join(", ");
    case "photos": return d.photos.length === 1 ? "1 photo" : `${d.photos.length} photos`;
    case "household": return d.people === 1 ? "1 person" : `${d.people} people`;
    default: return "";
  }
}

const Wrongly = ({ children }: { children: ReactNode }) => <p role="alert" className="mt-2 text-small text-danger">{children}</p>;
const Round = ({ label, ...rest }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) => <button type="button" aria-label={label} className="grid size-12 place-items-center rounded-full border-2 border-primary bg-surface text-primary transition active:scale-90 disabled:opacity-45" {...rest} />;

type DollarsProps = { label: string; optional?: boolean; placeholder: string; hint?: string; error?: string; value: number | null; onChange: (value: number | null) => void };
function Dollars({ value, onChange, ...rest }: DollarsProps) {
  return <TextField {...rest} className={FIELD} icon={<span className="font-semibold text-ink">$</span>} inputMode="numeric" autoComplete="off" enterKeyHint="done" value={value ?? ""} onChange={(e) => { const digits = e.target.value.replace(/\D/g, "").slice(0, 5); onChange(digits ? Number(digits) : null); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />;
}

function Posted({ draft }: { draft: RoomDraft }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[30rem] flex-col items-center justify-center px-(--gutter) py-8 text-center">
      <div className="pb-12"><div className="relative isolate my-12"><Confetti /><Image src={house} alt="" loading="eager" sizes="128px" className="w-32 animate-land" /></div></div>
      <h1 className="text-display leading-tight font-bold">Your room is live</h1>
      <p className="mt-3 text-lead">When someone asks about it, you&apos;ll see them in Chats. You have 48 hours to answer each one.</p>
      <div className="mt-8 grid w-full gap-3">
        <ShareButton path={`/r/${draft.id}`} title={draft.title} className={buttonClass({ size: "lg", full: true })}>Share it</ShareButton>
        <Link href="/me/listings" className={buttonClass({ variant: "secondary", size: "lg", full: true })}>See my listings</Link>
      </div>
    </main>
  );
}

/** The shape of the first step, so nothing moves when it arrives. */
export function WizardSkeleton() {
  return (
    <main role="status" aria-label="Loading" className="mx-auto flex min-h-dvh w-full max-w-[30rem] flex-col px-(--gutter) pt-[calc(env(safe-area-inset-top)+16px)]">
      <Skeleton className="mt-4 ml-12 h-2 rounded-full" /><Skeleton className="mt-12 h-10 w-56" /><Skeleton className="mt-2 h-10 w-44" />
      <Skeleton className="mt-8 h-17 rounded-panel" /><div className="mt-6 grid gap-3">{KINDS.map((k) => <Skeleton key={k.id} className="h-16 rounded-panel" />)}</div>
    </main>
  );
}
