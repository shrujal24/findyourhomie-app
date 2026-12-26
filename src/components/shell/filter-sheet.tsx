"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { LifestyleIcon } from "@/components/brand/lifestyle-icon";
import { ChipSelect, PillChoice, PillSelect } from "@/components/ui/chips";
import { RangeSlider, SelectField } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { BUDGET_MAX, BUDGET_MIN, countFilters, countRoomFilters, money, NO_FILTERS, type Asked } from "@/lib/filters";
import { countHabits, HABITS } from "@/lib/habits";
import { KEYWORDS } from "@/lib/keywords";
import { FOOD, LANGUAGES } from "@/lib/lifestyle";
import { FEATURE_FILTERS, KINDS } from "@/lib/rooms";
import { CITIES, cityOf, DISTANCES, PROVINCES, type PlaceId } from "@/lib/places";
import type { SaidGender } from "@/lib/onboarding/questions";
import type { Filters } from "@/lib/types";
import { useAppState } from "./app-state";

const GENDER_ASK = { homie: "I'd like to live with", home: "Who lives there" };
const GENDERS: { id: SaidGender; label: string }[] = [{ id: "woman", label: "Women" }, { id: "man", label: "Men" }, { id: "nonbinary", label: "Non-binary people" }];

// Every heading says whose habits these are, so nobody fills them in about themselves.
const FOOD_ASK = { homie: "What your homie eats", home: "What your housemates eat" };
const LANGUAGE_ASK = { homie: "Languages your homie speaks", home: "Languages your housemates speak" };

const EXTRAS = [{ id: "utilities", label: "Utilities included" }, { id: "transit", label: "Near transit" }] as const;

type Props = {
  /** Who the filters describe: one homie, or everyone living in a home. */
  about: "homie" | "home";
  /** How many match. With `unknownFits`, also counts those who haven't answered that question. Never shown: seeing a total spoils the deck. */
  count: (f: Filters, unknownFits?: Asked) => number;
  noun: string;
  /** Says that a filter also hides those who haven't answered it yet. */
  hidden: string;
  /** Something else to open the sheet with, instead of the Filters button. */
  trigger?: (open: () => void) => ReactNode;
};

const PILL = "relative inline-flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 font-display text-small font-semibold whitespace-nowrap transition duration-fast after:absolute after:-inset-x-1 after:-inset-y-1 active:scale-95";

/** One row under the top bar: every filter behind a button, then the popular ones as words that switch on with a tap. */
export function FilterRow(props: Omit<Props, "trigger">) {
  const { filters, setFilters } = useAppState();
  return (
    <div className="flex shrink-0 items-center gap-2 pb-2 pl-(--gutter)">
      <FilterControl {...props} />
      <ul aria-label="Quick filters" className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1 pr-(--gutter) pl-1 [mask-image:linear-gradient(to_right,transparent,black_6px)]">
        {KEYWORDS[props.about].map(({ id, icon, label, on, flip }) => (
          <li key={id} className="shrink-0">
            <button type="button" aria-pressed={on(filters)} onClick={() => setFilters(flip(filters))} className={cn(PILL, on(filters) ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink")}>
              {icon && <LifestyleIcon name={icon} size={18} />}{label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The filter button plus its sheet. Changes only apply when you tap the main button. */
export function FilterControl({ about, count, noun, hidden, trigger }: Props) {
  const { filters, setFilters } = useAppState();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [more, setMore] = useState(false);
  const moreId = useId();
  const picked = draft.languages.length + countHabits(draft.habits);
  const results = count(draft);
  const city = cityOf(draft.place);
  const unsaid = draft.genders.length ? count(draft, "gender") - results : 0;
  const active = countFilters(filters) + (about === "home" ? countRoomFilters(filters) : 0);
  const start = () => { setDraft(filters); setMore(filters.languages.length + countHabits(filters.habits) > 0); setOpen(true); };

  return (
    <>
      {trigger ? trigger(start) : (
        <button type="button" aria-label={active ? `Filters, ${active} active` : "Filters"} onClick={start} className={cn(PILL, "border-primary bg-primary text-on-primary")}>
          <SlidersHorizontal size={16} aria-hidden="true" />Filters
          {active > 0 ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-surface px-1 text-caption font-bold text-primary">{active}</span> : <ChevronDown size={16} aria-hidden="true" />}
        </button>
      )}
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        glass
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setDraft(NO_FILTERS)}>Clear</Button>
            {/* The number is only for our tests. */}
            <Button full data-count={results} onClick={() => { setFilters(draft); setOpen(false); }}>
              {results ? `Show ${noun}` : `No ${noun} fit yet`}
            </Button>
          </div>
        }
      >
        <div className="space-y-8">
          <div className="space-y-4">
            <SelectField label="City or province" value={draft.place ?? ""} onChange={(e) => setDraft({ ...draft, place: (e.target.value || null) as PlaceId })}>
              <option value="">Anywhere in Canada</option>
              {PROVINCES.map((p) => (
                <optgroup key={p.id} label={p.name}>
                  <option value={p.id}>All of {p.name}</option>
                  {CITIES.filter((c) => c.province === p.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </optgroup>
              ))}
            </SelectField>
            {city && (
              <div className="animate-rise">
                <PillChoice
                  legend="Distance" hint={`From the centre of ${city.name}`} value={draft.within} onChange={(within) => setDraft({ ...draft, within })}
                  options={DISTANCES.map((km) => ({ value: km, label: km ? `${km} km` : `${city.name} only` }))}
                />
              </div>
            )}
          </div>
          {about === "home" && (
            <>
              <PillSelect legend="Kind of place" hint="Pick any, or leave empty for all" options={KINDS.map(({ label }) => ({ id: label, label }))} value={draft.types} onChange={(v) => setDraft({ ...draft, types: KINDS.map((k) => k.label).filter((l) => v.includes(l)) })} />
              <PillSelect
                legend="Must have" hint="Only shows rooms with all of these" options={[...FEATURE_FILTERS.map(({ label }) => ({ id: label, label })), ...EXTRAS]}
                value={[...draft.features, ...EXTRAS.filter((e) => draft[e.id]).map((e) => e.id)]}
                onChange={(v) => setDraft({ ...draft, features: FEATURE_FILTERS.map((f) => f.label).filter((l) => v.includes(l)), transit: v.includes("transit"), utilities: v.includes("utilities") })}
              />
            </>
          )}
          <PillSelect legend={GENDER_ASK[about]} hint={unsaid ? hidden : "Pick any, or leave empty for everyone"} options={GENDERS} value={draft.genders} onChange={(v) => setDraft({ ...draft, genders: GENDERS.map((g) => g.id).filter((id) => v.includes(id)) })} />
          <RangeSlider label="Budget" min={BUDGET_MIN} max={BUDGET_MAX} value={draft.budget} format={money} onChange={(budget) => setDraft({ ...draft, budget })} />
          <ChipSelect legend={FOOD_ASK[about]} hint="Show anyone who fits at least one" options={FOOD} value={draft.food} onChange={(food) => setDraft({ ...draft, food })} />
          <div>
            <button type="button" aria-expanded={more} aria-controls={moreId} onClick={() => setMore(!more)} className="flex min-h-14 w-full items-center justify-between gap-3 border-t border-line font-display text-lead font-semibold transition active:opacity-70">
              <span>More filters{picked > 0 && <span className="text-primary"> ({picked})</span>}</span>
              <ChevronDown size={22} aria-hidden="true" className={cn("transition-transform duration-base", more && "rotate-180")} />
            </button>
            <div id={moreId} hidden={!more} className="animate-rise space-y-8 pt-4">
              {HABITS.map(({ id, options, ...ask }) => {
                const value = draft.habits[id] ?? [];
                const unknown = value.length ? count(draft, id) - results : 0;
                return <PillSelect key={id} legend={ask[about]} hint={unknown ? hidden : "Pick any that suit you"} options={options} value={value} onChange={(v) => setDraft({ ...draft, habits: { ...draft.habits, [id]: v } })} />;
              })}
              <ChipSelect legend={LANGUAGE_ASK[about]} options={LANGUAGES} value={draft.languages} onChange={(languages) => setDraft({ ...draft, languages })} />
            </div>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
