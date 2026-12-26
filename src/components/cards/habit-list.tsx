import { HABITS, SAID_BY_CHIP, type Habits } from "@/lib/habits";
import type { LifestyleId } from "@/lib/lifestyle";

/** What people said about living together, for one person or a whole home. Questions nobody answered are left out, and so are answers the `chips` nearby already give. */
export function HabitList({ people, chips = [] }: { people: Habits[]; chips?: LifestyleId[] }) {
  const rows = HABITS.map(({ id, label, options }) => ({ id, label, given: options.filter((o) => people.some((p) => p[id] === o.id)) }))
    .filter(({ id, given }) => !given.every((o) => { const chip = SAID_BY_CHIP[id]?.[o.id]; return chip && chips.includes(chip); }))
    .map(({ given, ...r }) => ({ ...r, answers: given.map((o) => o.label) }));
  if (rows.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 text-lead font-semibold">Day to day</h3>
      <dl className="grid gap-2 text-small">
        {rows.map((r) => (
          <div key={r.id} className="flex justify-between gap-4">
            <dt className="text-ink-soft">{r.label}</dt>
            <dd className="text-right font-semibold">{r.answers.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
