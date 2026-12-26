import { Ban, BedDouble, BriefcaseBusiness, CalendarDays, Camera, Cat, Languages, MapPin, MessageCircle, PartyPopper, Salad, Sparkles, Target, UserRound, Wallet, Wine, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ListWaiting, PageTrouble, WIDE_PAGE } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { money } from "@/lib/filters";
import { HABITS, type HabitId } from "@/lib/habits";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { loadAnswers } from "@/lib/onboarding/answers";
import { FOOD_NAMES, OCCUPATION_NAMES } from "@/lib/onboarding/names";
import { ageOn, DEAL_BREAKERS, PROMPTS, type Intent } from "@/lib/onboarding/questions";
import { isLooking } from "@/lib/onboarding/steps";
import { areaOf } from "@/lib/places";
import { monthDay } from "@/lib/said";

export const metadata: Metadata = { title: "Edit profile" };

export default function ProfilePage() {
  return <><TopBar title="Edit profile" back={{ href: "/me", label: "Me" }} /><div className={WIDE_PAGE}><Suspense fallback={<ListWaiting />}><Mine /></Suspense></div></>;
}

const REASONS: Record<Intent, string> = { need: "I need a room", have: "I have a room", together: "Rent together" };
const list = (words: (string | undefined)[] | null | undefined, none: string) => words && (words.filter(Boolean).join(", ") || none);

/** Every answer in one place. Each row opens its question, which comes back here. */
async function Mine() {
  await connection();
  const loaded = await loadAnswers();
  if ("problem" in loaded) return <PageTrouble problem={loaded.problem} what="your profile" />;
  const a = loaded.answers, looking = isLooking(a.intents);
  const habit = (id: HabitId) => HABITS.find((h) => h.id === id)!.options.find((o) => o.id === a[id])?.label;
  const { moving } = a, lines = a.prompts && PROMPTS.filter((p) => a.prompts![p.id]).length;
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-start">
      <Group title="You">
        <Row icon={Camera} title="Photos" said={a.photos.length ? `${a.photos.length} added` : null} to="/photo" />
        <Row icon={UserRound} title="Name, birthday and gender" said={a.name && [a.name, a.born && ageOn(a.born)].filter(Boolean).join(", ")} to="/about" />
        <Row icon={BriefcaseBusiness} title="What you do" said={a.occupation && [OCCUPATION_NAMES[a.occupation], a.workplace].filter(Boolean).join(", ")} to="/work" />
        <Row icon={MessageCircle} title="In your words" said={lines ? `${lines} of ${PROMPTS.length} written` : null} to="/about-me" />
      </Group>
      <Group title="Your move">
        <Row icon={Target} title="What brings you here" said={list(a.intents?.map((id) => REASONS[id]), "")} to="" />
        {looking && <>
          <Row icon={MapPin} title="Where" said={list(a.areas?.map((id) => areaOf(id)?.name), "")} to="/where" />
          <Row icon={Wallet} title="Budget" said={a.budget && `${money(a.budget[0])} to ${money(a.budget[1])}`} to="/budget" />
          <Row icon={CalendarDays} title="Move-in date" said={moving && (moving.when === "soon" ? "As soon as possible" : moving.when === "flexible" ? "Flexible" : monthDay(moving.date))} to="/when" />
        </>}
      </Group>
      <Group title="How you live">
        <Row icon={Salad} title="Food" said={list(a.food?.map((id) => FOOD_NAMES[id]), "No preference")} to="/food" />
        <Row icon={Languages} title="Languages" said={list(a.languages?.map((id) => LANGUAGE_NAMES[id]), "")} to="/languages" />
        <Row icon={Sparkles} title="Tidiness" said={habit("tidiness")} to="/tidiness" />
        <Row icon={BedDouble} title="Bedtime" said={habit("bedtime")} to="/bedtime" />
        <Row icon={PartyPopper} title="Guests and parties" said={habit("guests")} to="/guests" />
        <Row icon={Wine} title="Smoking and drinking" said={habit("smoking")} to="/smoking" />
        <Row icon={Cat} title="Pets" said={habit("pets")} to="/pets" />
        <Row icon={BriefcaseBusiness} title="Where you work or study" said={habit("work")} to="/work-from" />
      </Group>
      {looking && <Group title="Must-haves">
        <Row icon={Ban} title="Deal-breakers" said={list(a.dealBreakers?.map((id) => DEAL_BREAKERS.find((d) => d.id === id)?.label), "None")} to="/deal-breakers" />
      </Group>}
    </div>
  );
}
const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2 className="mb-2 ml-1 text-lead font-semibold">{title}</h2><MenuGroup>{children}</MenuGroup></section>;
const Row = ({ icon: Icon, title, said, to }: { icon: LucideIcon; title: string; said: string | null | undefined; to: string }) => (
  <MenuRow icon={<Icon size={21} aria-hidden="true" />} title={title} note={said || "Not added yet"} href={`/onboarding${to}?from=profile`} />
);
