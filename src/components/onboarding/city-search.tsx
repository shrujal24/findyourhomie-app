"use client";

import { Search } from "lucide-react";
import { useId, useState } from "react";
import { TextField } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { AREAS, areaOf, type AreaId } from "@/lib/places";

type Props = {
  label: string; className?: string; error?: string;
  /** What is typed so far. */
  text: string; onText: (text: string) => void;
  onPick: (id: AreaId) => void;
  /** Already picked, so not offered again. */
  taken?: readonly AreaId[];
};

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const find = (text: string, taken: readonly AreaId[]) => {
  const wanted = plain(text);
  return wanted ? AREAS.filter(({ id, name }) => !taken.includes(id) && plain(name).split(" ").some((_, i, words) => words.slice(i).join(" ").startsWith(wanted))).slice(0, 5) : [];
};

/** A city field that suggests as you type. Works by touch, mouse, or arrow keys and Enter. */
export function CitySearch({ label, className, error, text, onText, onPick, taken = [] }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const found = find(text, taken);
  const listed = open && plain(text) !== "";
  const picked = taken.map(areaOf).find((area) => area && plain(area.name).startsWith(plain(text)));
  const pick = (area: AreaId) => { onPick(area); setOpen(false); setAt(0); };
  return (
    <div className={cn("relative", className)}>
      <TextField
        label={label} error={error} icon={<Search size={22} className="text-primary" />} placeholder="Search city"
        role="combobox" aria-expanded={listed} aria-controls={`${id}l`} aria-autocomplete="list" aria-activedescendant={listed && found[at] ? `${id}${at}` : undefined}
        autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" maxLength={40}
        className="[&>label]:font-sans [&>label]:font-bold"
        value={text} onChange={(e) => { onText(e.target.value); setOpen(true); setAt(0); }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            if (found.length) setAt((at + (e.key === "ArrowDown" ? (listed ? 1 : 0) : found.length - 1)) % found.length);
          } else if (e.key === "Enter" && listed && found[at]) { e.preventDefault(); pick(found[at].id); }
          else if (e.key === "Escape") setOpen(false);
        }}
      />
      {listed && (
        // Floats over the page, so nothing below moves while typing.
        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-panel border border-line bg-surface shadow-card">
          <ul id={`${id}l`} role="listbox" aria-label={label}>
            {found.map((area, i) => (
              <li
                key={area.id} id={`${id}${i}`} role="option" aria-selected={i === at}
                // Keeps the field focused, so the list is still there when the tap lands.
                onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(area.id)} onPointerMove={() => setAt(i)}
                className={cn("flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4", i === at && "bg-surface-soft")}
              >
                <span className="font-semibold">{area.name}</span><span className="text-small text-ink-soft">{area.note}</span>
              </li>
            ))}
          </ul>
          {!found.length && <p role="status" className="px-4 py-3 text-small">{picked ? `${picked.name} is already picked.` : "We don't have that one yet. Try the nearest city."}</p>}
        </div>
      )}
    </div>
  );
}
