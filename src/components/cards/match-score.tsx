/** How well two people fit, on a full profile. White on the logo green (Shrujal, December 31). The only place for it: nothing else may use `bg-match`. */
export function MatchScore({ value }: { value: number }) {
  return <p className="shrink-0 rounded-full bg-match px-4 py-2 font-display text-small font-bold text-on-primary">{value}% match</p>;
}
