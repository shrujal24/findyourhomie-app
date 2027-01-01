"use client";

import { LocateFixed, MapPin } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { DateField, RangeSlider, TextField } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { BUDGET, rentProblem, tidyBudget } from "@/lib/onboarding/amounts";
import { AREA_MAX, COMMUTE_MAX, dayProblem, today, type Moving, type Stay, type When } from "@/lib/onboarding/questions";
import { areaOf, areasNear, NEARBY, type AreaId } from "@/lib/places";
import { ChoiceTiles, FIELD } from "./basics";
import { CitySearch } from "./city-search";
import { useNearMe } from "./use-near-me";
import armchair from "../../../designs/05-forest/assets/clay/armchair.png";
import calendar from "../../../designs/05-forest/assets/clay/calendar.png";
import chai from "../../../designs/04-onboarding/assets/quiz/chai.png";
import clock from "../../../designs/05-forest/assets/clay/clock.png";
import house from "../../../designs/05-forest/assets/clay/house.png";
import roomKey from "../../../designs/05-forest/assets/clay/key.png";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Step, Tick, type StepProps } from "./step";

// The line breaks in these headings are part of the design, and keep them the same height while loading.
export const TITLES = {
  where: "Where do you\nwant to live?", when: "When do you\nwant to move?", budget: "What's your\nmonthly budget?",
  "room-where": "Where is\nyour room?", "room-when": "When is\nit available?", rent: "What's the\nmonthly rent?",
};
export const PRIVATE_NOTE = "Your exact address stays private.";

const WHENS: { id: When; label: string }[] = [{ id: "soon", label: "As soon as possible" }, { id: "date", label: "Pick a date" }, { id: "flexible", label: "I'm flexible" }];
const STAYS: { id: Stay; label: string }[] = [{ id: "short", label: "Under 6 months" }, { id: "medium", label: "6 to 12 months" }, { id: "long", label: "Over a year" }, { id: "unsure", label: "Not sure" }];

const NEAR_ME = { idle: "Use my location", finding: "Finding places near you…", found: "Showing places near you", far: "We're not in your area yet. Search instead.", off: "Location is off for this site. Search instead.", failed: "Couldn't find you. Tap to try again." };

type Frame = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem" | "progress" | "label">;

/** One or more places to live, and somewhere they travel to often. */
export function WhereQuestion({ value, onChange, onContinue, ...step }: Frame & { value: { areas: AreaId[]; commute: string }; onChange: (value: { areas: AreaId[]; commute: string }) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [early, setEarly] = useState(false);
  // What someone found by searching stays on show after it is unticked, so nothing vanishes under their finger.
  const [found, setFound] = useState<AreaId[]>([]);
  const { areas } = value;
  const [offered, setOffered] = useState<AreaId[]>(NEARBY);
  // Once someone has started picking, places near them are added to the end, so no chip moves under their finger.
  const touched = useRef(areas.length > 0);
  const nearMe = useNearMe((point) => {
    const near = areasNear(point);
    if (near.length) setOffered((now) => (touched.current ? [...new Set([...now, ...near])] : near));
    return near.length > 0;
  });
  // Asks as soon as the question opens, unless they have already answered it.
  const { ask } = nearMe;
  useEffect(() => { if (!touched.current) ask(true); }, [ask]);
  const chips = [...new Set([...offered, ...areas, ...found])];
  const full = areas.length >= AREA_MAX;
  const toggle = (area: AreaId) => { touched.current = true; onChange({ ...value, areas: areas.includes(area) ? areas.filter((a) => a !== area) : full ? areas : [...areas, area] }); };
  return (
    <Step title={TITLES.where} foot={<Homie beside={house} cheer={areas} />} ready={areas.length > 0} nudge={early && !areas.length ? "Pick at least one place." : full ? `That's the most you can pick: ${AREA_MAX}.` : undefined} onContinue={() => (areas.length ? onContinue() : setEarly(true))} {...step}>
      {() => (
        <div className="grid gap-8">
          <div>
            <CitySearch label="City or area" text={text} onText={setText} taken={areas} onPick={(area) => { setText(""); setFound([...found, area]); if (!areas.includes(area)) toggle(area); }} />
            <button type="button" onClick={() => ask()} disabled={nearMe.state === "finding"} className="mt-1 flex min-h-11 items-center gap-2 rounded-full text-left text-small font-bold text-primary transition duration-fast active:scale-[0.97]">
              <LocateFixed size={20} className="shrink-0" aria-hidden="true" /><span aria-live="polite">{NEAR_ME[nearMe.state]}</span>
            </button>
            <div role="group" aria-label="Places you'd live" className="mt-2 flex flex-wrap gap-3">
              {chips.map((area) => {
                const on = areas.includes(area);
                return (
                  <label key={area} className={cn("relative flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 pr-3 pl-4 text-small font-bold transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink active:scale-[0.97]", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}>
                    <input type="checkbox" name={`${id}a`} value={area} checked={on} onChange={() => toggle(area)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full outline-none" />
                    <span className="pointer-events-none">{areaOf(area)?.name}</span><Tick on={on} small className="pointer-events-none" />
                  </label>
                );
              })}
            </div>
          </div>
          <TextField
            label="Commute to" optional className={FIELD} icon={<MapPin size={22} className="text-primary" />} placeholder="School, work or a station" enterKeyHint="done" maxLength={COMMUTE_MAX}
            value={value.commute} onChange={(e) => onChange({ ...value, commute: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
          />
        </div>
      )}
    </Step>
  );
}

/** When, and for how long. Used for moving in, and for when a room comes free. */
export function WhenQuestion({ of, value, onChange, onContinue, ...step }: Frame & { of: "when" | "room-when"; value: Moving; onChange: (value: Moving) => void }) {
  const id = useId();
  const form = useRef<HTMLDivElement>(null);
  const [tried, setTried] = useState(false);
  const { when, date, stay } = value;
  const wrong = when === "date" ? dayProblem(date) : undefined;
  const missing = !when ? "Pick when." : wrong ? "Check the date." : !stay ? "Pick a length of stay." : undefined;
  const go = () => {
    if (!missing) return onContinue();
    setTried(true);
    const part = !when ? "when" : wrong ? "date" : "stay";
    form.current?.querySelector<HTMLElement>(`[data-part=${part}] input`)?.focus();
  };
  return (
    <Step title={TITLES[of]} foot={<Homie flip={of === "room-when"} beside={of === "when" ? calendar : clock} cheer={[when, stay]} />} ready={!missing} nudge={tried ? missing : undefined} onContinue={go} {...step}>
      {({ labelledBy }) => (
        <div ref={form} className="grid gap-6">
          <div data-part="when" role="radiogroup" aria-labelledby={labelledBy} className="grid gap-3">
            {WHENS.map((option) => {
              const on = when === option.id;
              return (
                <div key={option.id} className="grid gap-3">
                  <label className={cn("relative flex min-h-15 cursor-pointer items-center justify-between rounded-panel border-2 px-4 font-bold tracking-tight transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink active:scale-[0.98]", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}>
                    <input type="radio" name={`${id}w`} value={option.id} checked={on} onChange={() => onChange({ ...value, when: option.id })} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
                    <span className="pointer-events-none">{of === "room-when" && option.id === "soon" ? "It's free now" : option.label}</span><Tick on={on} small className="pointer-events-none" />
                  </label>
                  {option.id === "date" && on && (
                    <div data-part="date" className="animate-rise">
                      <DateField label="Date" className="[&>label]:sr-only" min={today()} value={date} onChange={(next) => onChange({ ...value, date: next })} error={tried ? wrong : undefined} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div data-part="stay">
            <h2 id={`${id}s`} className="mb-2 font-sans text-body font-bold">Length of stay</h2>
            <ChoiceTiles options={STAYS} value={stay} onChange={(next) => onChange({ ...value, stay: next })} labelledBy={`${id}s`} />
          </div>
        </div>
      )}
    </Step>
  );
}

/** The least and most someone would pay. Type either amount, or slide. */
export function BudgetQuestion({ value, onChange, ...step }: Frame & { value: [number, number]; onChange: (value: [number, number]) => void }) {
  const [low, high] = value;
  const settle = () => onChange(tidyBudget(value));
  return (
    <Step title={TITLES.budget} foot={<Homie flip beside={chai} />} {...step}>
      {({ labelledBy }) => (
        <div role="group" aria-labelledby={labelledBy} className="pt-6">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <Amount label="Lowest" value={low} onChange={(n) => onChange([n, high])} onDone={settle} />
            <span className="text-small">to</span>
            <Amount label="Highest" value={high} onChange={(n) => onChange([low, n])} onDone={settle} />
          </div>
          <p className="mt-3 mb-6 text-center text-small font-medium">CAD a month{Math.max(low, high) >= BUDGET.max && ", or more"}</p>
          <RangeSlider bare label="Budget" min={BUDGET.min} max={BUDGET.max} step={BUDGET.step} value={tidyBudget(value)} onChange={onChange} format={(n) => `$${n.toLocaleString("en-CA")}`} />
        </div>
      )}
    </Step>
  );
}

/** Where the room is: a city, and the neighbourhood if they want to say. */
export function RoomWhereQuestion({ value, onChange, onContinue, ...step }: Frame & { value: { city: AreaId | null; area: string }; onChange: (value: { city: AreaId | null; area: string }) => void }) {
  const form = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(areaOf(value.city)?.name ?? "");
  const [tried, setTried] = useState(false);
  const go = () => {
    if (value.city) return onContinue();
    setTried(true);
    form.current?.querySelector("input")?.focus();
  };
  return (
    <Step title={TITLES["room-where"]} foot={<Homie beside={armchair} cheer={value.city} />} hint={PRIVATE_NOTE} ready={value.city !== null} onContinue={go} {...step}>
      {() => (
        <div ref={form} className="grid gap-6">
          <CitySearch
            label="City" text={text} error={tried && !value.city ? "Pick a city from the list." : undefined}
            // Typing a name in full counts as picking it. Changing it un-picks the old one.
            onText={(next) => { setText(next); onChange({ ...value, city: areaOf(next.trim().toLowerCase().replace(/ /g, "-"))?.id ?? null }); }}
            onPick={(city) => { setText(areaOf(city)!.name); onChange({ ...value, city }); }}
          />
          <TextField
            label="Area" optional className={FIELD} icon={<MapPin size={22} className="text-primary" />} placeholder="Neighbourhood" enterKeyHint="done" maxLength={60}
            value={value.area} onChange={(e) => onChange({ ...value, area: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
          />
        </div>
      )}
    </Step>
  );
}

export function RentQuestion({ value, onChange, onContinue, ...step }: Frame & { value: number | null; onChange: (value: number) => void }) {
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  const wrong = rentProblem(value);
  const go = () => {
    if (!wrong) return onContinue();
    setTried(true);
    form.current?.querySelector("input")?.focus();
  };
  return (
    <Step title={TITLES.rent} foot={<Homie beside={roomKey} />} ready={!wrong} nudge={tried ? wrong : undefined} onContinue={go} {...step}>
      {() => (
        <div ref={form} className="pt-6">
          <Amount big label="Monthly rent" value={value ?? 0} onChange={onChange} onEnter={go} />
          <p className="mt-3 text-center text-small font-medium">CAD a month</p>
        </div>
      )}
    </Step>
  );
}

type AmountProps = { label: string; value: number; onChange: (value: number) => void; onDone?: () => void; onEnter?: () => void; big?: boolean };

/** A large dollar amount to type. The comma waits until typing stops, so the cursor never jumps. */
function Amount({ label, value, onChange, onDone, onEnter, big }: AmountProps) {
  const [typing, setTyping] = useState(false);
  return (
    <input
      inputMode="numeric" autoComplete="off" enterKeyHint="done" aria-label={`${label}, in dollars a month`} placeholder="$0"
      value={value ? `$${typing ? value : value.toLocaleString("en-CA")}` : ""}
      // The comma goes first, then everything is selected, so typing replaces the old amount instead of adding to it.
      onFocus={(e) => { const field = e.currentTarget; flushSync(() => setTyping(true)); field.select(); }} onBlur={() => { setTyping(false); onDone?.(); }}
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 5)))}
      onKeyDown={(e) => { if (e.key === "Enter") { e.currentTarget.blur(); onEnter?.(); } }}
      className={cn(css.amount, "w-full min-w-0 rounded-panel border border-line-strong bg-surface text-center font-bold tracking-tight tabular-nums transition outline-none placeholder:text-ink-soft focus:border-primary focus:ring-1 focus:ring-primary focus:outline-4 focus:outline-offset-1 focus:outline-sage/50", big && css.big)}
    />
  );
}
