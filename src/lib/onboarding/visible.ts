import type { Answers } from "./questions";

export type Hidden = { why: string; fix?: { label: string; href: string } };

/** Why someone isn't in other people's Homies deck. Follows the rules in the `shows_homie` database function. */
export function hiddenBecause({ status, intents, name, born, areas }: Answers): Hidden | null {
  if (status === "found") return { why: "You've found your homie, so you're not in the deck." };
  if (!intents) return { why: "Tell us what brings you here, so homies can find you.", fix: { label: "Finish your profile", href: "/onboarding?from=homies" } };
  if (intents.every((id) => id === "have")) return { why: "Homies is for people looking for a home. Rooms you post will show in Rooms." };
  if (!name || !born) return { why: "Add your name and date of birth, so homies can find you.", fix: { label: "Add your basics", href: "/onboarding/about?from=homies" } };
  if (!areas) return { why: "Add where you want to live, so homies can find you.", fix: { label: "Add your areas", href: "/onboarding/where?from=homies" } };
  return null;
}
