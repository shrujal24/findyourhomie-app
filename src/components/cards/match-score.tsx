/** How well two people fit, on a full profile. The only place for this bright green: nothing else may use `bg-match`. */
export function MatchScore({ value }: { value: number }) {
  return <p className="shrink-0 rounded-full bg-match px-4 py-2 font-display text-small font-bold text-ink">{value}% match</p>;
}
