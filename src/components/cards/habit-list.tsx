import { HABITS, type Habits } from "@/lib/habits";

/** What people said about living together, for one person or a whole home. Questions nobody answered are left out. */
export function HabitList({ people }: { people: Habits[] }) {
  const rows = HABITS.map(({ id, label, options }) => ({ id, label, answers: options.filter((o) => people.some((p) => p[id] === o.id)).map((o) => o.label) })).filter((r) => r.answers.length > 0);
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
