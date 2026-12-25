import type { Habits } from "./habits";
import { LANGUAGE_NAMES, type LanguageId } from "./languages";
import { FOOD, type LifestyleId } from "./lifestyle";
import { clashes, matchScore, traitsOf, type Living } from "./matching";
import { HOMIES, ME } from "./mock-data";
import type { Answers } from "./onboarding/questions";
import { areaOf, spotOf, type AreaId } from "./places";
import type { Homie, HomieLook, SampleHomie } from "./types";

/**
 * Made-up people who fill the Homies deck until enough real ones have joined. They live in the code, never in the
 * database, and every one is tagged "Sample". Real people come first and each one takes a sample's place, so the
 * samples are gone once there are DECK_SIZE real people. SAMPLE_HOMIES=off removes them for anyone signed in.
 */
export const DECK_SIZE = 100;

// The same "random" numbers every time, so a person never changes between visits.
let seed = 20261225;
const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const one = <T,>(from: readonly T[]) => from[Math.floor(random() * from.length)];
const maybe = (chance: number) => random() < chance;

// Names are dealt out without looking at food or language: neither says anything about the other.
const WOMEN = "Aditi Aisha Alisha Amrita Anika Anjali Avni Bhavna Charu Deepa Divya Esha Farah Gauri Isha Jasleen Jaya Juhi Kavya Khushi Kiran Lavanya Mahira Manju Maya Mira Nandini Nadia Neha Nisha Pooja Prerna Rhea Riya Roshni Sana Sanjana Shreya Simran Sneha Swati Tanvi Tara Trisha Vani Vidya Zara".split(" ");
const MEN = "Aakash Abhinav Aditya Ajeet Akshay Amit Anand Arjun Armaan Ashwin Ayaan Danish Dhruv Farhan Gagan Gaurav Hardik Imran Ishaan Jatin Kabir Karan Karthik Kunal Manav Mihir Mohit Naveen Neel Nikhil Omar Parth Pranav Rahul Rajat Ravi Rehan Rishi Sahil Samir Siddharth Tejas Tushar Varun Vikram Yash Yusuf".split(" ");
const ROLES = ["Business student", "Nursing student", "Computer science student", "Culinary student", "Engineering student", "Design student", "New grad, job hunting", "Accountant", "Software developer", "Pharmacy assistant", "Dental hygienist", "Civil engineer", "Teacher", "Bank advisor", "Warehouse supervisor", "Paralegal", "Lab technician", "Marketing assistant", "Physiotherapist", "Electrician apprentice"];
// Repeats make a place more common. Most are around where we launch.
const PLACES: AreaId[] = ["brampton", "brampton", "brampton", "brampton", "mississauga", "mississauga", "mississauga", "mississauga", "etobicoke", "etobicoke", "etobicoke", "toronto", "toronto", "north-york", "scarborough", "milton", "oakville", "vaughan", "ajax", "hamilton", "kitchener", "waterloo", "london", "ottawa", "vancouver", "surrey", "calgary", "edmonton"];
const SPOKEN: LanguageId[] = ["hindi", "hindi", "gujarati", "punjabi", "punjabi", "tamil", "telugu", "urdu", "bengali", "marathi", "malayalam", "nepali", "kannada", "french"];
const MOVING = ["Jan 15", "Feb 1", "Feb 1", "Feb 15", "Mar 1", "Mar 1", "Apr 1", "May 1"];

/** One line that never contradicts their answers. */
const SAYS: { fits: (h: Habits) => boolean; lines: string[] }[] = [
  { fits: (h) => h.bedtime === "early", lines: ["Up before the kettle boils.", "Morning walks, early dinners.", "In bed by ten, no regrets."] },
  { fits: (h) => h.bedtime === "late", lines: ["Midnight Maggi, headphones on.", "Late shows, quiet footsteps.", "My best ideas come after eleven."] },
  { fits: (h) => h.tidiness === "super", lines: ["I wipe the counter while it cooks.", "A clean sink is my love language."] },
  { fits: (h) => h.guests === "hosting" || h.guests === "often", lines: ["There's always an extra plate.", "Game nights at ours, bring snacks."] },
  { fits: (h) => h.guests === "rarely", lines: ["Quiet home, good book, hot chai.", "I like a calm place to come back to."] },
  { fits: (h) => h.pets === "have", lines: ["My cat will want to interview you."] },
  { fits: () => true, lines: ["Looking for a home, not just a room.", "Splits groceries fairly, down to the dhania.", "Here for good food and easy company.", "I label my leftovers and share them anyway."] },
];

const DRAWN = [ME, ...HOMIES].map((h) => h.look);
function look(woman: boolean): HomieLook {
  const shared = { face: one(DRAWN).face, expression: one(DRAWN).expression, skin: one(DRAWN).skin, hairColor: one(DRAWN).hairColor, top: one(DRAWN).top, backdrop: one(DRAWN).backdrop, turn: Math.round(random() * 12) - 6, glasses: maybe(0.25) ? DRAWN.find((l) => l.glasses)!.glasses : undefined };
  return woman
    ? { ...shared, hair: one(["long", "wavy", "bun", "bob", "braid", "curly"] as const), outfit: one(["kurta", "crew", "collar", "hoodie"] as const), earrings: maybe(0.5), softBrows: true }
    : { ...shared, hair: one(["short", "fade", "curly", "short"] as const), outfit: one(["crew", "collar", "hoodie"] as const), beard: maybe(0.5) ? one(["full", "stubble"] as const) : undefined };
}

/** Leaves about one answer in twelve out, as real people do. */
const answer = <T,>(from: readonly T[]) => (maybe(0.08) ? undefined : one(from));

type Sample = { homie: SampleHomie; living: Living };
function invent(i: number): Sample {
  const woman = i % 2 === 0, home = one(PLACES), nearby: AreaId[] = ["brampton", "mississauga", "etobicoke"];
  const second = nearby.includes(home) && maybe(0.4) ? one(nearby) : home;
  const areas = [...new Set([home, second])], low = 500 + Math.floor(random() * 21) * 25, budget: [number, number] = [low, low + 100 + Math.floor(random() * 13) * 25];
  const habits: Habits = {
    work: answer(["out", "out", "mix", "home"] as const), bedtime: answer(["early", "midnight", "midnight", "late", "varies"] as const), tidiness: answer(["super", "enough", "enough", "relaxed"] as const),
    guests: answer(["rarely", "sometimes", "sometimes", "often", "hosting"] as const), smoking: answer(["neither", "neither", "neither", "drink", "smoke", "both"] as const), pets: answer(["happy", "happy", "none", "have"] as const),
  };
  const living: Living = { areas, budget, food: [one(FOOD)], languages: [...new Set<LanguageId>(["english", one(SPOKEN), one(SPOKEN)])], habits };
  const lines = SAYS.filter((s) => s.fits(habits)).flatMap((s) => s.lines), headline = one(lines);
  return {
    living,
    homie: {
      id: `sample-${i}`, name: (woman ? WOMEN : MEN)[Math.floor(i / 2)], age: 19 + Math.floor(random() * 13), role: one(ROLES), area: areas.map((id) => areaOf(id)!.name).join(", "), spots: areas.map(spotOf), budget,
      moveIn: one(MOVING), match: 0, verified: false, headline, bio: headline, lifestyle: traitsOf(living), habits, look: look(woman),
      gender: i % 31 === 30 ? "nonbinary" : woman ? "woman" : "man",
    },
  };
}

/** What a hand-written sample can be compared on. */
const livingOf = (h: SampleHomie): Living => ({
  areas: h.spots.map((s) => s.city), budget: h.budget, habits: h.habits,
  food: h.lifestyle.filter((id) => FOOD.includes(id)), languages: h.lifestyle.filter((id): id is LifestyleId & LanguageId => id in LANGUAGE_NAMES),
});
const HAND_WRITTEN: Sample[] = HOMIES.map((homie) => ({ homie, living: livingOf(homie) }));
const EVERYONE: Sample[] = [...HAND_WRITTEN, ...Array.from({ length: DECK_SIZE - HAND_WRITTEN.length }, (_, i) => invent(i))];

const best = (a: Homie, b: Homie) => (b.match ?? -1) - (a.match ?? -1);

/** Up to `room` samples for someone signed in, compared with their own answers. Nobody made up gets a blue tick. */
export function samplesFor(me: Living, { dealBreakers, gender }: Pick<Answers, "dealBreakers" | "gender">, room: number): Homie[] {
  const picks = dealBreakers ?? [], same = picks.includes("samegender") && gender && gender !== "unsaid" ? gender : null;
  return EVERYONE.filter(({ homie, living }) => !clashes(picks, living, me) && (!same || homie.gender === same))
    .map(({ homie, living }): Homie => ({ ...homie, lifestyle: traitsOf(living), match: matchScore(me, living), verified: false, sample: true })).sort(best).slice(0, Math.max(0, room));
}

/** The whole deck for visitors, compared with the sample person. The hand-written ones come first. */
export function samplesForVisitors(): Homie[] {
  const me = livingOf(ME);
  return [...HOMIES, ...EVERYONE.slice(HOMIES.length).map(({ homie, living }): Homie => ({ ...homie, match: matchScore(me, living) })).sort(best)].map((h) => ({ ...h, sample: true }));
}
