/** A plain outline of a person, for someone without a photo. `high` keeps the head at the top, clear of words on the picture. */
export function Nobody({ high = false }: { high?: boolean }) {
  return <svg viewBox="0 0 152 152" preserveAspectRatio={high ? "xMidYMin meet" : undefined} aria-hidden="true" className="size-full bg-mint/60 text-surface"><g fill="currentColor"><circle cx="76" cy="58" r="32" /><ellipse cx="76" cy="146" rx="57" ry="44" /></g></svg>;
}
