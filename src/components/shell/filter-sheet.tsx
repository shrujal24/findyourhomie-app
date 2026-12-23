"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, IconButton } from "@/components/ui/button";
import { ChipSelect, PillChoice } from "@/components/ui/chips";
import { RangeSlider, SelectField } from "@/components/ui/fields";
import { BUDGET_MAX, BUDGET_MIN, countFilters, money, NO_FILTERS } from "@/lib/filters";
import { FOOD, LANGUAGES } from "@/lib/lifestyle";
import { CITIES, cityOf, DISTANCES, PROVINCES, type PlaceId } from "@/lib/places";
import type { Filters } from "@/lib/types";
import { useAppState } from "./app-state";

/** The filter button plus its sheet. Changes only apply when you tap the main button. */
export function FilterControl({ count, noun }: { count: (f: Filters) => number; noun: [one: string, many: string] }) {
  const { filters, setFilters } = useAppState();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const results = count(draft);
  const city = cityOf(draft.place);

  return (
    <>
      <IconButton label="Filters" badge={countFilters(filters)} onClick={() => { setDraft(filters); setOpen(true); }}>
        <SlidersHorizontal size={21} aria-hidden="true" />
      </IconButton>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setDraft(NO_FILTERS)}>Clear</Button>
            <Button full onClick={() => { setFilters(draft); setOpen(false); }}>
              Show {results} {results === 1 ? noun[0] : noun[1]}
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
          <RangeSlider label="Budget" min={BUDGET_MIN} max={BUDGET_MAX} value={draft.budget} format={money} onChange={(budget) => setDraft({ ...draft, budget })} />
          <ChipSelect legend="Food" hint="Show anyone who fits at least one" options={FOOD} value={draft.food} onChange={(food) => setDraft({ ...draft, food })} />
          <ChipSelect legend="Languages" options={LANGUAGES} value={draft.languages} onChange={(languages) => setDraft({ ...draft, languages })} />
        </div>
      </BottomSheet>
    </>
  );
}
