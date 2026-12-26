import { dayProblem, promptProblem, tidy, today, type Stay } from "./onboarding/questions";
import { RENT } from "./onboarding/amounts";
import { AREAS, areaOf, type AreaId } from "./places";
import { ABOUT_MAX, isWholeKind, PEOPLE_MAX, PLACE_MAX, type FeatureId, type Kind, type RoomDraft, type RoomStep, type RuleId } from "./rooms";

/**
 * Turns a WhatsApp or Facebook post into the start of a listing. Plain rules that run on the phone: nothing is sent anywhere,
 * and nothing is guessed in silence. Whatever could mean two things is left empty, with a question for that step in `asks`.
 */
export type PostRead = { found: Partial<RoomDraft>; asks: Partial<Record<RoomStep, string>>; /** Something had to be left out of the words. */ left: ("contact" | "people")[] };

export const POST_MAX = 4000;
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?";
/** Neighbourhoods and stations people name instead of the city. `true` means it can be the neighbourhood too. */
const KNOWN: [RegExp, AreaId, string | null][] = [
  [/\bbramalea\b/i, "brampton", "Bramalea"], [/\bheart ?lake\b/i, "brampton", "Heart Lake"], [/\bspringdale\b/i, "brampton", "Springdale"], [/\bcastlemore\b/i, "brampton", "Castlemore"], [/\bmount pleasant go\b/i, "brampton", "Mount Pleasant"],
  [/\bsquare ?one\b/i, "mississauga", "Square One"], [/\bmeadowvale\b/i, "mississauga", "Meadowvale"], [/\berin mills\b/i, "mississauga", "Erin Mills"], [/\bstreetsville\b/i, "mississauga", "Streetsville"], [/\bport credit\b/i, "mississauga", "Port Credit"], [/\bmalton\b/i, "mississauga", "Malton"], [/\bcooksville\b/i, "mississauga", "Cooksville"],
  [/\bliberty village\b/i, "toronto", "Liberty Village"], [/\brexdale\b/i, "etobicoke", "Rexdale"], [/\bthorncliffe\b/i, "toronto", "Thorncliffe Park"],
  [/\bn\.?d\.?g\b|notre[- ]dame[- ]de[- ]gr[aâ]ce/i, "montreal", "Notre-Dame-de-Grâce"], [/\bc[oô]te[- ]des[- ]neiges\b/i, "montreal", "Côte-des-Neiges"], [/\bverdun\b/i, "montreal", "Verdun"], [/\bparc[- ]ex(?:tension)?\b/i, "montreal", "Parc-Extension"], [/\bplateau\b/i, "montreal", "Le Plateau"],
  [/\bvilla[- ]maria\b/i, "montreal", null], [/\bvend[oô]me\b/i, "montreal", null], [/\bconcordia\b|\bmcgill\b/i, "montreal", null],
];
const NICKNAMES: [RegExp, string][] = [[/montr[ée]al/gi, "Montreal"], [/\b(?:missisauga|mississuaga|missisagua|sauga)\b/gi, "Mississauga"], [/\bscarboro\b/gi, "Scarborough"], [/\bnorthyork\b/gi, "North York"], [/\brichmondhill\b/gi, "Richmond Hill"]];
const FEATURE_WORDS: [FeatureId, RegExp][] = [
  ["furnished", /\b(?:fully |semi[- ]?)?furnished\b/gi], ["bath", /\b(?:private|own|attached|personal)\s+(?:full\s+)?(?:bath(?:room)?|washroom)\b|\ben-?suite\b(?!\s+laundry)/gi], ["laundry", /\blaundry\b|\bwasher\b/gi], ["parking", /\bparking\b/gi],
  ["wifi", /\bwi-?\s?fi\b|\binternet\b/gi], ["kitchen", /\bkitchen\b/gi], ["entrance", /\b(?:separate|private|own|side)\s+entrance\b/gi], ["desk", /\b(?:study )?desk\b|\bstudy table\b/gi], ["closet", /\bclosets?\b|\bwardrobe\b/gi],
  ["ac", /\ba\/?c\b|\bair[- ]?condition\w*/gi], ["dishwasher", /\bdishwasher\b/gi], ["balcony", /\bbalcon(?:y|ies)\b/gi], ["gym", /\bgym\b/gi],
];
const RULE_WORDS: [RuleId, RegExp][] = [
  ["nosmoking", /\bno[- ]smok\w*|\bnon[- ]?smok\w*|\bsmoke[- ]free\b/i], ["nopets", /\bno pets?\b|\bpets? not allowed\b/i], ["vegkitchen", /\bveg(?:etarian|gie)?s?\s+(?:only|kitchen|home|house|household)\b|\bonly veg(?:etarian)?s?\b|\bno non[- ]?veg\b/i],
  ["noparties", /\bno part(?:y|ies)\b/i], ["noshoes", /\bshoes off\b|\bno shoes\b/i],
];

const FAITHS = "muslims?|hindus?|sikhs?|christians?|jains?|catholics?|jewish|brahmins?|jatts?|patels?|caste|religio\\w+";
const WHO = `famil(?:y|ies)|couples?|bachelors?|students?|girls?|boys?|females?|males?|ladies|gents|lad(?:y|ies)|wom[ae]n|men|singles?|professionals?|indians?|punjabis?|gujaratis?|tamils?|telugus?|malayalis?|bengalis?|pakistanis?|desis?|canadians?|kids|children|seniors?|veg(?:etarian)?s?|${FAITHS}`;
/** "Only girls", "families preferred", "no students": who may apply. */
const picky = (who: string) => new RegExp(`\\b(?:only|prefer\\w*|no|ideal for|suitable for|looking for|strictly)\\s+(?:for\\s+)?(?:\\w+\\s+){0,2}?(?:${who})\\b|\\b(?:${who})\\b[^.\\n]{0,24}\\b(?:only|prefer\\w*|welcome)\\b`, "i");
const ANYONE = picky(WHO), FAITH = picky(FAITHS);

const PHONE = /(?:\d[\s().+-]*){7,}/g;
const day = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const daysFrom = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/** WhatsApp's own additions, bold marks and odd spaces. */
function clean(post: string) {
  let text = post.slice(0, POST_MAX).replace(/\r/g, "").replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "").replace(/[\u00a0\u202f]/g, " ").replace(/[’‘]/g, "'");
  text = text.replace(/^\[?\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4},? \d{1,2}:\d{2}(?::\d{2})?(?: ?[ap]\.?m\.?)?\]?(?: -)? (?:[^:\n]{1,40}: )?/gim, "").replace(/^forwarded(?: many times)?$/gim, "");
  text = text.replace(/([*_~])(?=\S)([^\n]*?\S)\1(?!\w)/g, "$2").replace(/½/g, " 1/2");
  for (const [wrong, right] of NICKNAMES) text = text.replace(wrong, right);
  return text.trim();
}

function readKind(text: string): Kind | "unsure" | null {
  const quebec = /\b[1-9](?:\s+1\/2|\.5)\b(?!\s*(?:bath|wash))/.test(text);
  const shared = /\bshar(?:ed|ing) (?:bed)?room\b|\broom[- ]?shar(?:e|ing)\b|\b(?:twin|double|triple) sharing\b|\bbed ?space\b|\bsharing basis\b/i.test(text);
  const room = /\b(?:private|single|master|separate|furnished|one|1|a|big|spacious|sunny|bright|cozy|large) (?:bed)?room (?:is |are |now )*(?:available|for rent|for lease|to rent|in\b|with)|\b(?:bed)?rooms? (?:is |are |now )*(?:for rent|to rent|for sublet|available|in (?:a|an|our|my|the) )|\b(?:looking for|need(?:ed)?|seeking|want(?:ed)?)\b[^.\n]{0,30}\b(?:roommate|roomate|room ?mate|housemate|flatmate)\b|\bprivate room\b/i.test(text);
  const basement = /\bbasement\b/i.test(text) && !/\bbasement (?:is )?(?:not included|rented|separate|excluded)|\bno basement\b/i.test(text);
  const entire = /\b(?:entire|whole|full)\s+(?:\w+\s+)?(?:house|home|apartment|apt|condo|unit|flat|place)\b/i.test(text);
  const house = /\b(?:(?:entire|whole|full|detached|semi[- ]detached)\s+(?:\w+\s+)?(?:house|home)|town ?house|(?:house|home)\s+(?:is\s+)?(?:available\s+)?for\s+(?:rent|lease))\b/i.test(text);
  const flat = quebec || /\b(?:apartment|apt|condo|flat|studio|bachelor (?:unit|apartment)|penthouse|\d ?\+? ?\d? ?(?:bhk|bed(?:room)?s?|br|bdrm)\b)/i.test(text);
  if (entire && room) return "unsure";
  if (shared) return "shared";
  if (basement) return "basement";
  const sublet = /\bsub-?(?:let|leas)|\blease (?:transfer|takeover|assignment)\b/i.test(text);
  if (room) return sublet ? "sublet" : "private";
  if (house) return "house";
  if (flat || entire) return "apartment";
  return sublet ? "sublet" : null;
}

/** Every rent-like amount, without deposits, parking and the like. */
function readMoney(text: string) {
  const rents = new Set<number>(); let deposit: number | null = null, low = false;
  for (const line of text.split("\n")) {
    const found = line.matchAll(/(\$|cad\s?|rs\.?\s?)?\s?(\d{1,2},\d{3}|\d+(?:\.\d+)?)(\s?k\b)?(?:\.\d\d)?\s*(\$|cad\b|dollars?\b|\/-|(?:\/|per|a|each)\s?(?:m\b|mo\b|month)|monthly|pm\b)?/gi);
    for (const m of found) {
      const before = line.slice(0, m.index).toLowerCase(), after = line.slice(m.index + m[0].length).toLowerCase(), amount = Math.round(Number(m[2].replace(",", "")) * (m[3] ? 1000 : 1));
      const paired = /(?:\$\s?\d[\d,]*|rent)\s*(?:-|–|to|or)\s*$/.test(before);
      if (!m[1] && !m[4] && !m[3] && !paired && !/(?:rent|price|asking|cost|deposit)[^\d.]{0,16}$/.test(before)) continue;
      if (/^\s*(?:security |damage |key |rent )?deposit/.test(after) || /deposit[^\d.,;]{0,18}$/.test(before)) { deposit ??= amount; continue; }
      if (/(?:parking|hydro|electric\w*|internet|wi-?fi|utilit\w*|heat|water|fee|bonus|discount|save|laundry|insurance)[^\d.,;+]{0,14}$/.test(before)) continue;
      if (/^\s*(?:extra |more |off\b|for |per |a |\/ ?)*(?:parking|hydro|electric|internet|wi-?fi|utilit(?!\w*\s+(?:are |is )?inc)|fee|laundry|night|day|week|off\b|person extra)/.test(after)) continue;
      if (amount < RENT.min || amount > RENT.max) continue;
      if (/\b(?:from|starting(?: at| from)?)\s*\$?\s*$/.test(before)) low = true;
      rents.add(amount);
    }
  }
  if (deposit === null && /\bno (?:security )?deposit\b/i.test(text)) deposit = 0;
  return { rents: [...rents], deposit, low };
}

type Day = { date: string; end: boolean; unclear?: string };
function readDays(text: string, from: string): Day[] {
  const days: (Day & { at: number })[] = [], year = Number(from.slice(0, 4));
  const add = (at: number, m: number, d: number, y?: number, unclear?: string) => {
    if (m < 1 || m > 12 || d < 1 || d > 31) return;
    // Without a year it is the next one to come. One that has only just gone means it is free already.
    const guess = y ?? (daysFrom(day(year, m, d), from) > 60 ? year + 1 : daysFrom(from, day(year, m, d)) > 305 ? year - 1 : year);
    const before = text.slice(Math.max(0, at - 28), at);
    days.push({ at, date: day(guess, m, d), end: /(?:\bend(?:s|ing)?\b|\bexpir\w+|\buntil\b|\btill?\b|\bthrough\b|\bto\b|[-–])(?:\s+(?:on|is|the))*\s*:?\s*$/i.test(before), unclear });
  };
  const month = (word: string) => MONTHS.indexOf(word.slice(0, 3).toLowerCase()) + 1, full = (y?: string) => (y ? Number(y.length === 2 ? `20${y}` : y) : undefined);
  let rest = text;
  const take = (pattern: RegExp, use: (m: RegExpExecArray) => void) => { rest = rest.replace(pattern, (...parts) => { const at = parts.findIndex((p) => typeof p === "number"), m = parts.slice(0, at) as unknown as RegExpExecArray; m.index = parts[at]; use(m); return " ".repeat(parts[0].length); }); };
  take(/\b(20\d\d)-(\d\d)-(\d\d)\b/g, (m) => add(m.index, Number(m[2]), Number(m[3]), Number(m[1])));
  take(new RegExp(`\\b${MONTH}\\s*(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\d|\\s*(?:bed|bath|room))(?:,?\\s*(20\\d\\d))?`, "gi"), (m) => add(m.index, month(m[1]), Number(m[2]), full(m[3])));
  take(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?${MONTH}(?:,?\\s*(20\\d\\d))?`, "gi"), (m) => add(m.index, month(m[2]), Number(m[1]), full(m[3])));
  take(/\b(\d{1,2})[/.](\d{1,2})[/.](20\d\d|\d\d)\b/g, (m) => { const [a, b] = [Number(m[1]), Number(m[2])]; add(m.index, a > 12 ? b : a, a > 12 ? a : b, full(m[3]), a <= 12 && b <= 12 && a !== b ? m[0] : undefined); });
  take(new RegExp(`\\b(?:from|starting|start|avail\\w*|in|for|until|till?|to|beginning|early|end of)\\s+(?:the\\s+)?${MONTH}(?:,?\\s*(20\\d\\d))?`, "gi"), (m) => add(m.index + m[0].toLowerCase().lastIndexOf(m[1].toLowerCase()), month(m[1]), 1, full(m[2])));
  return days.sort((a, b) => a.at - b.at);
}

function readStay(text: string, start: string, end?: string): Stay | null {
  if (end && end > start) { const months = Math.round(daysFrom(start, end) / 30.4); return months < 6 ? "short" : months <= 12 ? "medium" : "long"; }
  if (/\bmonth[- ]to[- ]month\b|\bmonthly basis\b|\bflexible (?:lease|stay|term)\b/i.test(text)) return "unsure";
  const length = text.match(/\b(\d{1,2}|one|two|six)\s*\+?\s*-?(months?|years?|yr)\b\s*(?:minimum|min|lease|stay|contract|term|rental)?/gi)?.find((m) => /lease|stay|contract|term|minimum|min|rental/i.test(m) || /year|yr/i.test(m));
  if (length && !/\b(?:years?|yr)\s*(?:old|experience)/i.test(text)) {
    const word = length.match(/\d{1,2}|one|two|six/i)![0].toLowerCase(), n = ({ one: 1, two: 2, six: 6 } as Record<string, number>)[word] ?? Number(word), months = /year|yr/i.test(length) ? n * 12 : n;
    return months < 6 ? "short" : months <= 12 ? "medium" : "long";
  }
  if (/\blong[- ]term\b/i.test(text)) return "long";
  if (/\bshort[- ]term\b/i.test(text)) return "short";
  if (/\b(?:yearly|annual|year) lease\b/i.test(text)) return "medium";
  return null;
}

function readPlace(text: string): { city: AreaId | null; area: string; ask?: string } {
  const known = KNOWN.find(([words]) => words.test(text)), area = known?.[2] ?? "", seen: { id: AreaId; near: boolean }[] = [];
  for (const { id, name } of AREAS) for (const m of text.matchAll(new RegExp(`\\b${name}\\b(?!\\s+(?:rd|road|st|street|ave|avenue|blvd|dr|drive|station|line)\\b)`, "gi"))) seen.push({ id, near: /\b(?:to|from|near|towards|of)\s+(?:downtown\s+)?$/i.test(text.slice(0, m.index)) });
  // "20 min to Toronto" says what's near, not where it is. A part of Toronto says more than Toronto.
  let ids = [...new Set((seen.some((s) => !s.near) ? seen.filter((s) => !s.near) : seen).map((s) => s.id))];
  if (ids.some((id) => areaOf(id)!.note === "Toronto")) ids = ids.filter((id) => id !== "toronto");
  if (known && ids.includes(known[1])) return { city: known[1], area };
  if (ids.length > 1) return { city: null, area: "", ask: `Your post names ${ids.map((id) => areaOf(id)!.name).join(" and ")}. Which one is it in?` };
  if (ids.length === 1) return seen.every((s) => s.near) ? { city: ids[0], area: "", ask: `Is it in ${areaOf(ids[0])!.name}, or only near it?` } : { city: ids[0], area: "" };
  if (known) return { city: known[1], area, ask: `We think it's in ${areaOf(known[1])!.name}, from your post. Is that right?` };
  return { city: null, area: "" };
}

function readTransit(text: string) {
  const about = /\b(?:bus(?:es)?|metro|subway|lrt|ttc|go (?:station|bus|train)|\w+ go\b|z[uü]m|skytrain|train|transit|station)\b/i;
  for (const line of text.split("\n")) {
    if (!about.test(line)) continue;
    const parts = [line, ...line.split(/[.;!]\s+|,\s+/)].map((p) => p.replace(/^[^\p{L}\d]+/u, "").replace(/[\s.,;!]+$/, ""));
    const fit = parts.find((p) => about.test(p) && p.length >= 5 && p.length <= PLACE_MAX && !promptProblem(p));
    if (fit) return fit[0].toUpperCase() + fit.slice(1);
  }
  return "";
}

function readFeatures(text: string) {
  return FEATURE_WORDS.flatMap(([id, words]) => {
    const has = [...text.matchAll(words)].some((m) => !/\b(?:no|not|without|un|non)[\s-]*(?:\w+\s)?$/i.test(text.slice(0, m.index)) && !/^\s*(?:is |are )?(?:not |extra|unavailable|\$?\d+ (?:extra|more)|(?:available )?(?:for|at) (?:extra|additional|\$))/i.test(text.slice(m.index + m[0].length)));
    return has ? [id] : [];
  });
}

/** The words for the listing: theirs, without contact details, addresses, or who may and may not apply. */
function readAbout(text: string, whole: boolean) {
  const left = new Set<"contact" | "people">();
  const without = (value: string, pattern: RegExp) => value.replace(pattern, () => { left.add("contact"); return " "; });
  const lines = text.split("\n").map((line) => {
    // Amounts and dates aren't phone numbers, however many digits they add up to.
    let words = without(line, /https?:\/\/\S+|\bwww\.\S+|\S+@\S+\.\S+/gi);
    words = without(words, /(?:(?:please |pls |kindly )?\b(?:call|text|whats ?app|dm|contact|message|msg|phone|ph|cell|tel|reach)\b[^.\n\d]{0,30})?\+?(?:\d[\s().+-]*){7,}/gi);
    words = without(words, /\b(?:located |address:? ?)?(?:at |on )?\d{1,5}[a-z]?\s+(?:[A-Z][\w']+\s+){1,3}(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|crescent|cres|court|crt|ct|way|lane|ln|place|pl|terrace)\b\.?(?:,? ?(?:unit|apt|suite|#)\s?#?\d+)?/gi);
    words = without(words, /\b[a-z]\d[a-z]\s?\d[a-z]\d\b|\b(?:unit|apt|suite) ?(?:no\.? ?)?#?\d+\b/gi);
    return words.split(/(?<=[.!?])\s+/).filter((sentence) => { const drop = (whole ? ANYONE : FAITH).test(sentence); if (drop) left.add("people"); return !drop; }).join(" ").replace(/[^\S\n]+/g, " ").replace(/ ([.,!?])/g, "$1").trim();
  }).filter((line) => /\p{L}{2}|^$/u.test(line));
  let about = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (promptProblem(about)) about = about.replace(PHONE, " ");
  if (about.length > ABOUT_MAX) about = about.slice(0, ABOUT_MAX).replace(/\s+\S*$/, "");
  return { about: about.trim(), left: [...left] };
}

/** `from` is today. Null when nothing in the words is about a place to live. */
export function readPost(post: string, from = today()): PostRead | null {
  const text = clean(post), found: Partial<RoomDraft> = {}, asks: PostRead["asks"] = {}, details: string[] = [];
  const kind = readKind(text), { rents, deposit, low } = readMoney(text), place = readPlace(text), days = readDays(text, from);
  if (kind === "unsure") asks.type = "Your post mentions a room and a whole place. Which one is it?";
  else if (kind) found.kind = kind;
  const whole = isWholeKind(found.kind ?? null);

  if (place.city) found.city = place.city;
  if (place.area) found.area = place.area;
  if (place.ask) asks.place = place.ask;
  const transit = readTransit(text);
  if (transit) found.transit = transit;

  if (rents.length === 1) { found.price = rents[0]; if (low) details.push(`Your post says from $${rents[0].toLocaleString("en-CA")}. Is that the rent?`); }
  if (rents.length > 1) details.push(`We saw ${rents.map((r) => `$${r.toLocaleString("en-CA")}`).join(" and ")}. Which is the rent?`);
  if (deposit !== null) found.deposit = deposit;

  const inc = "\\b(?:all[- ])?inc\\w*", bills = "\\b(?:utilit\\w*|all bills|bills)\\b";
  const extra = new RegExp(`(?:plus|\\+|\\bnot inc\\w*|\\bexclud\\w*|\\bwithout)[^.\\n]{0,14}${bills}|${bills}[^.\\n]{0,10}(?:not inc|extra|exclud|separate|split|shared)`, "i").test(text);
  if (!extra && new RegExp(`${bills}[^.\\n]{0,24}${inc}|${inc}[^.\\n]{0,40}${bills}|\\ball[- ]inclusive\\b|\\beverything (?:is )?inc\\w*|\\bwith (?:all )?utilit`, "i").test(text)) found.utilities = true;
  else if (!extra && new RegExp(`\\b(?:heat\\w*|hot ?water|water|hydro|electric\\w*)\\b[^\\n]{0,60}${inc}|${inc}[^\\n]{0,40}\\b(?:heat\\w*|hot ?water|hydro|electric\\w*)\\b`, "i").test(text)) details.push("Your post says some bills are included. Tick the box only if the rent covers all of them.");

  const start = days.find((d) => !d.end), end = days.find((d) => d.end);
  if (start?.unclear) details.push(`${start.unclear} could be two dates. When is it free?`);
  else if (start && start.date <= from && daysFrom(start.date, from) <= 60) found.moving = { when: "soon", date: "", stay: null };
  else if (start && !dayProblem(start.date, from)) found.moving = { when: "date", date: start.date, stay: null };
  else if (!start && /\b(?:available|avail|free|vacant|move[- ]in|ready)\b[^.\n]{0,20}\b(?:now|immediate\w*|asap|right away|today)\b|\bimmediate\w* (?:available|availability|move|possession|occupancy)|\bimmediately available\b/i.test(text)) found.moving = { when: "soon", date: "", stay: null };
  else if (!start && /\bflexible (?:move|date|start)|\bmove[- ]in (?:date )?(?:is )?flexible/i.test(text)) found.moving = { when: "flexible", date: "", stay: null };
  const stay = readStay(text, found.moving?.date || from, end?.unclear ? undefined : end?.date);
  if (stay) found.moving = { ...(found.moving ?? { when: null, date: "" }), stay };
  if (details.length) asks.details = details.join(" ");

  const features = readFeatures(text), rules = whole ? [] : RULE_WORDS.flatMap(([id, words]) => (words.test(text) ? [id] : []));
  if (features.length) found.features = features;
  if (rules.length) found.rules = rules;
  const people = whole ? null : text.match(/\b(\d{1,2}|one|two|three|four|five)\s+(?:\w+\s+)?(?:people|persons?|roommates?|housemates?|girls?|boys?|guys?|students?|tenants?|others?)\b[^.\n]{0,16}\b(?:liv\w+|stay\w+|already|current\w*|here|there)\b/i);
  const count = people && (["one", "two", "three", "four", "five"].indexOf(people[1].toLowerCase()) + 1 || Number(people[1]));
  if (count && count <= PEOPLE_MAX) found.people = count;

  const useful = [found.kind, found.price, found.moving, features.length || null, rents.length || null, asks.type].filter((v) => v !== undefined && v !== null).length;
  if (!useful) return null;
  const { about, left } = readAbout(text, whole);
  if (tidy(about, ABOUT_MAX)) found.about = about;
  return { found, asks, left };
}

/** The draft with what was found. What the post doesn't say about the place is asked, not filled in from an older answer. */
export function withPost(draft: RoomDraft, { found }: PostRead): RoomDraft {
  return { ...draft, kind: null, city: null, area: "", transit: "", price: null, deposit: null, utilities: false, moving: { when: null, date: "", stay: null }, features: [], rules: [], people: null, title: "", about: "", ...found };
}
