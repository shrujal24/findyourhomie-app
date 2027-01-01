// Tests rooms, requests, stories, settings and the admin area in real browsers, against our real database scripts
// (db-server.mjs). Needs a production build first: npm run build && npm run test:rooms. Add a group's name to run only that one.
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { CODE, startDbServer } from "./db-server.mjs";
/** Everyone here was born on January 1, 2000. */
const AGE = new Date().getUTCFullYear() - 2000;

const PORT = Number(process.env.PORT ?? 3290), base = `http://localhost:${PORT}`;
const supabase = await startDbServer(PORT + 100);
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "sb_secret_test", VERCEL_ENV: "production", ACCOUNT_PREVIEW: "", SAMPLE_HOMIES: "" }, stdio: process.env.SHOW ? "inherit" : "ignore" });
for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0, pages = [];
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || detail === "" ? "" : ` (${detail})`}`); };
const LIFE = { intents: ["need"], born: "2000-01-01", areas: ["brampton"], budget_min: 700, budget_max: 1000, food: ["veg"], languages: ["english", "gujarati"], bedtime: "early", tidiness: "super", guests: "rarely", smoking: "neither", pets: "happy", work_from: "home", commute: "Secret Office", workplace: "Secret Works" };
const jpg = (color) => sharp({ create: { width: 900, height: 700, channels: 3, background: color } }).jpeg().toBuffer();
const photo = async (name, color) => ({ name: `${name}.jpg`, mimeType: "image/jpeg", buffer: await jpg(color) });

async function open(at, email, options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, ...options });
  await context.addInitScript(() => {
    sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1"); window.shift = 0;
    localStorage.setItem("fyh-quick", JSON.stringify({ day: new Date().toDateString(), asked: 99, later: {} })); // Those questions are tested in homies.mjs.
    new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  const page = await context.newPage(); pages.push(page);
  page.setDefaultTimeout(10_000);
  page.on("pageerror", (e) => check(`no page error (${e.message.slice(0, 200)})`, false));
  page.on("console", (m) => { if (/hydrat/i.test(m.text())) check(`no hydration trouble (${m.text().slice(0, 200)})`, false); });
  if (email) {
    await logIn(page, email);
    await page.waitForURL(`${base}/homies`);
  }
  if (at !== "/homies" || !email) await page.goto(base + at);
  const seen = (locator, timeout = 8000) => locator.filter({ visible: true }).first().waitFor({ timeout }).then(() => true, () => false);
  const button = (name, exact = true) => page.getByRole("button", { name, exact }).filter({ visible: true }).first();
  return {
    page, context, seen, button, go: (path) => page.goto(base + path),
    says: (text, timeout) => seen(page.getByText(text), timeout), 
    // A dimmed button still answers a tap here, by saying what's missing.
    tap: async (name, exact) => { const b = button(name, exact); await b.waitFor(); await b.click({ force: (await b.getAttribute("aria-disabled")) === "true" }); },
    link: (name) => page.getByRole("link", { name }).filter({ visible: true }).first(),
    wide: () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), shift: () => page.evaluate(() => window.shift),
    pick: (name) => ["radio", "checkbox", "button"].map((role) => page.getByRole(role, { name: new RegExp(`^${name}`) })).reduce((a, b) => a.or(b)).first().click(),
  };
}
/** Passes rooms until this one is on top, and returns how to undo that. */
async function reach(t, title) {
  const top = () => t.page.locator("div:not([inert]) > article h2").first().innerText(); let passed = 0;
  while ((await top()) !== title && passed < 6) { await t.tap("Pass"); await t.page.waitForTimeout(900); passed++; }
  return async () => { for (; passed; passed--) { await t.tap(/undo/i, false); await t.page.waitForTimeout(900); } };
}
const waitFor = async (what, ms = 6000) => { for (let t = 0; t < ms; t += 100) { if (what()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };
/** A listing, straight into the database. */
async function listing(owner, more = {}) {
  const path = `${owner}/${crypto.randomUUID()}.jpg`, row = { owner, kind: "private", title: "Sunny room", city: "brampton", area: "Bramalea", price: 850, free_when: "soon", stay: "long", photos: [path], people: 2, genders: ["woman"], food: ["veg"], languages: ["gujarati"], bedtime: "early", tidiness: "super", features: ["laundry"], ...more };
  supabase.files.set(`room-photos/${path}`, await jpg("#64a0c8")); await supabase.rows("insert into storage.objects values ('room-photos', $1)", [path]);
  const keys = Object.keys(row);
  return (await supabase.rows(`insert into public.rooms (${keys}) values (${keys.map((_, i) => `$${i + 1}`)}) returning id`, Object.values(row)))[0].id;
}

/** Writing a listing from start to finish, changing it, pausing it and filling it. */
async function posting() {
  const host = await supabase.add("host@example.com", { ...LIFE, name: "Hetal", gender: "woman", intents: ["have"] });
  const a = await open("/post-room", "host@example.com"), { page } = a;
  check("post: starts with the kind", await a.says("What are you"));
  await a.tap("Continue"); check("post: nothing picked says so", await a.says("Pick what you're renting out."));
  await a.pick("Whole house"); check("post: whole places explain the rules", await a.says(/human rights rules/)); await a.pick("Private room");
  await a.tap("Continue"); await a.says("Where is it?");
  await page.getByLabel("City", { exact: true }).fill("bramp"); await page.getByRole("option", { name: /Brampton/ }).click();
  await page.getByLabel(/^Neighbourhood/).fill("Call 905 555 1234 7"); await a.tap("Continue"); check("post: phone numbers stay out", await a.says(/Leave out phone numbers/));
  await page.getByLabel(/^Neighbourhood/).fill("Bramalea"); await a.tap("Continue");
  await a.says("The details"); await a.tap("Continue"); check("post: goes to what's missing", (await a.says("Add the monthly rent.")) && await page.getByLabel("Rent a month").evaluate((el) => el === document.activeElement));
  await page.getByLabel("Rent a month").fill("850"); await page.getByText("Utilities are included").click(); await a.pick("It's free now"); await a.pick("Over a year"); await a.pick("Laundry");
  check("post: nothing is wider than the phone", !(await a.wide()));
  await a.tap("Continue"); await a.says("Show it off");
  await page.locator("input[type=file]").setInputFiles([await photo("a", "#c86428"), await photo("b", "#2864c8")]);
  check("post: photos upload, the first is the cover", (await a.seen(page.getByRole("button", { name: "Move photo 2 earlier" }))) && await a.says("Cover"));
  await page.reload(); check("post: a refresh keeps everything", (await a.says("Show it off")) && await a.seen(page.getByRole("button", { name: "Move photo 2 earlier" })));
  const before = await page.locator("ul img").first().getAttribute("src"); await a.tap("Move photo 2 earlier"); check("post: photos can be reordered", (await page.locator("ul img").nth(1).getAttribute("src")) === before);
  await a.tap("Remove photo 2"); await a.tap("Continue"); await a.says("there now?");
  await a.tap("Continue"); check("post: asks how many live there", await a.says("Say how many people live there now."));
  await a.tap("One more"); await a.tap("One more"); check("post: starts from my own answers", await page.getByRole("radio", { name: "Early" }).isChecked() && await page.getByRole("button", { name: "Vegetarian" }).getAttribute("aria-pressed") === "true");
  await a.tap("Continue"); await a.says("Ready to post?"); check("post: suggests a title", (await page.getByLabel("Title").inputValue()) === "Private room in Bramalea");
  await page.goBack(); check("post: the phone's Back goes one step back", await a.says("there now?")); await page.goForward(); await a.says("Ready to post?");
  await page.getByRole("button", { name: /^Place/ }).click(); await a.says("Where is it?"); await page.getByLabel(/^Closest transit/).fill("8 min walk to the GO"); await a.tap("Done"); check("post: one change goes straight back", await a.says("Ready to post?"));
  supabase.control.fail = "/rest/v1/rooms"; await a.tap("Post my room"); check("post: a failure keeps the listing", await a.says(/We couldn't save that/)); supabase.control.fail = null;
  await a.tap("Post my room"); check("post: live only once saved", await a.says("Your room is live"));
  const [room] = await supabase.rows("select * from public.rooms where owner = $1", [host]);
  check("post: saved as written", room?.price === 850 && room.utilities && room.photos.length === 1 && room.people === 2 && room.transit === "8 min walk to the GO" && room.stay === "long", JSON.stringify(room));
  await a.link("See my listings").click(); check("listings: it's there", (await a.says("Private room in Bramalea")) && await a.says("0 views"));
  await page.getByRole("button", { name: /^Manage/ }).click(); await a.link(/^Edit/).click(); await a.says("Ready to post?");
  await page.getByLabel("Title").fill("Bright room near the GO"); await a.tap("Save changes"); await page.waitForURL("**/me/listings"); check("listings: a change shows", await a.says("Bright room near the GO"));
  await page.getByRole("button", { name: /^Manage/ }).click(); await page.getByRole("button", { name: /^Pause/ }).click(); check("listings: pause", (await a.says("Paused", 4000)) && await new Promise((r) => setTimeout(r, 800)).then(async () => (await supabase.rows("select status from public.rooms where id = $1", [room.id]))[0].status === "paused"));
  await page.getByRole("button", { name: /^Manage/ }).click(); await page.getByRole("button", { name: /^Mark as filled/ }).click(); await a.tap("It's filled"); check("listings: filled asks for a story", (await a.says("Room filled!")) && await a.link("Share your story").isVisible());
  await a.tap("Not now"); await page.getByRole("button", { name: /^Manage/ }).click(); await page.getByRole("button", { name: /^Delete/ }).click(); await a.tap("Delete");
  check("listings: deleted, photos too", (await a.says("No rooms posted yet")) && (await supabase.rows("select 1 from storage.objects where bucket_id = 'room-photos' and name like $1", [`${host}/%`])).length === 0, JSON.stringify(await supabase.rows("select name from storage.objects where bucket_id='room-photos'")));
  await a.go("/post-room"); check("post: the next one starts empty", (await a.says("What are you")) && (await page.getByRole("radio", { checked: true }).count()) === 0);
  // A whole place never asks about people.
  await a.pick("Whole apartment"); await a.tap("Continue"); await a.says("Where is it?"); await page.getByLabel("City", { exact: true }).fill("Brampton"); await a.tap("Continue"); await page.getByLabel("Rent a month").fill("2100"); await a.pick("It's free now"); await a.pick("Over a year"); await a.tap("Continue");
  await page.locator("input[type=file]").setInputFiles([await photo("c", "#28c864")]); await a.says("Cover"); for (let i = 0; i < 80 && (await a.button("Continue").getAttribute("aria-disabled")); i++) await page.waitForTimeout(100); await a.tap("Continue"); check("post: a whole place skips the household", await a.says("Ready to post?"));
  await a.tap("Post my room"); await a.says("Your room is live"); const [flat] = await supabase.rows("select * from public.rooms where owner = $1", [host]);
  check("post: and keeps people out of it", flat?.kind === "apartment" && [flat.people, flat.genders, flat.food, flat.languages, flat.bedtime].every((v) => v === null), JSON.stringify(flat));
  await a.context.close();
}

/** Starting a listing from a WhatsApp post, and being asked only for the rest. */
async function pasting() {
  const host = await supabase.add("paste@example.com", { ...LIFE, name: "Pooja", gender: "woman", intents: ["have"] });
  const a = await open("/rooms", "paste@example.com"), { page } = a, sheet = page.locator("dialog[open]"), shot = async (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  await a.go("/post-room"); await a.says("Already have a post?"); await page.waitForTimeout(500); await shot("start"); check("paste: the page doesn't jump", (await a.shift()) < 0.02, await a.shift());
  await a.tap(/^Already have a post/, false); await a.tap("Fill in my listing"); check("paste: empty says so", await a.says("Paste your post first."));
  const box = page.getByRole("textbox", { name: "Your post" });
  await box.fill("https://facebook.com/groups/1/posts/2"); await a.tap("Fill in my listing"); check("paste: a link is explained", await a.says(/That's a link/));
  await box.fill("Beautiful large 4 1/2 available for lease transfer from Jan 1.\n-Two Spacious rooms. Master bedroom has a powder room and balcony.\n-One full washroom.\n-Large balcony with a beautiful view.\n-Heat, hotwater, stove and fridge are incuded.\n-One indoor parking spot.\n-Frequent buses to Villa Maria and Vendome metro station.\n-Families only. Call 514-555-1234.");
  await shot("paste"); await a.tap("Fill in my listing"); await a.says("Here's what we found"); await page.waitForTimeout(400); await shot("found"); const words = await sheet.innerText();
  check("paste: shows what it found, and what it will ask", /Whole apartment/.test(words) && /From Jan\.? 1/.test(words) && /The rent/.test(words) && /Length of stay/.test(words) && !/Who lives there/.test(words) && !(await a.wide()), words.replace(/\n/g, " | "));
  await a.tap("Use this"); check("paste: a guessed city is checked", (await a.says(/We think it's in Montreal/)) && (await page.getByLabel("City", { exact: true }).inputValue()) === "Montreal"); await page.waitForTimeout(500); await shot("place");
  await a.tap("Continue"); check("paste: then only what's missing", (await a.says("The details")) && (await a.says(/some bills are included/)) && await page.getByRole("radio", { name: "From a date" }).isChecked()); await shot("details");
  await page.getByLabel("Rent a month").fill("1650"); await a.pick("6 to 12 months"); await a.tap("Continue"); await a.says("Show it off");
  await page.locator("input[type=file]").setInputFiles([await photo("p", "#c86428")]); await a.says("Cover"); for (let i = 0; i < 80 && (await a.button("Continue").getAttribute("aria-disabled")); i++) await page.waitForTimeout(100);
  await a.tap("Continue"); await a.says("Ready to post?"); await a.tap("Post my room"); check("paste: goes live", await a.says("Your room is live"));
  const [room] = await supabase.rows("select * from public.rooms where owner = $1", [host]);
  check("paste: saved right, without the phone number or who may apply", room?.kind === "apartment" && room.city === "montreal" && room.price === 1650 && room.title === "Whole apartment in Montreal" && room.features.includes("balcony") && /Spacious rooms/.test(room.about) && !/555|Famil/i.test(room.about), JSON.stringify(room));
  await a.go("/rooms"); await a.go("/post-room?paste=1"); check("paste: opens straight from the Post menu", await a.seen(box)); await page.keyboard.press("Escape"); await page.waitForTimeout(400); check("paste: and closes to the usual questions", (await a.says("What are you")) && !page.url().includes("paste"));
  await a.context.close();
}

async function logIn(page, email) {
  await page.goto(`${base}/log-in`); await page.waitForTimeout(800);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
}

/** Two people: one asks about a room, the other answers. */
async function asking() {
  const owner = await supabase.add("owner@example.com", { ...LIFE, name: "Ojas", gender: "man", intents: ["have"] }), seeker = await supabase.add("seeker@example.com", { ...LIFE, name: "Sana", gender: "woman" });
  const room = await listing(owner), house = await listing(owner, { kind: "house", title: "Whole house", people: null, genders: null, food: null, languages: null, bedtime: null, tidiness: null, price: 2400 }), third = await listing(owner, { title: "Quiet basement", kind: "basement", price: 700 });
  const s = await open("/rooms", "seeker@example.com"), o = await open("/chats", "owner@example.com");
  const top = () => s.page.locator("div:not([inert]) > article h2").first().innerText();
  check("rooms: real ones, nothing made up", (await s.says("Sunny room")) && !(await s.page.getByText("Sample", { exact: true }).count()));
  check("rooms: the page doesn't jump", (await s.shift()) < 0.02, await s.shift());
  await s.page.getByRole("button", { name: /^Filters/ }).click(); check("rooms: all three are in the deck", (await s.page.locator("dialog[open] [data-count]").getAttribute("data-count")) === "3"); await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(400);
  check("rooms: posting is one tap away on a phone", (await s.link("Post a room").getAttribute("href")) === "/post-room");
  let back = await reach(s, "Sunny room");
  await s.page.getByRole("button", { name: "Save Sunny room" }).click(); await new Promise((r) => setTimeout(r, 800)); await s.page.keyboard.press("Escape");
  check("rooms: saving is kept", (await supabase.rows("select 1 from public.saved_rooms where user_id = $1", [seeker])).length === 1);
  await back(); back = await reach(s, "Whole house"); await s.page.getByRole("button", { name: "See details for Whole house" }).click(); const sheet = s.page.locator("dialog[open]");
  check("rooms: a whole place shows no match or household", (await s.seen(sheet.getByText("What you get"))) && !/Who lives here|match/i.test(await sheet.innerText())); await s.page.keyboard.press("Escape");
  await s.page.waitForTimeout(400); await back();
  // Passing, and undoing it.
  const first = await top(); await s.tap("Pass"); await s.page.waitForTimeout(900); check("rooms: a pass is kept", (await supabase.rows("select 1 from public.room_passes where user_id = $1", [seeker])).length === 1);
  await s.tap(/undo/i, false); await s.page.waitForTimeout(900); check("rooms: undo brings it back", (await top()) === first && (await supabase.rows("select 1 from public.room_passes")).length === 0, await top());
  // Asking: closing the sheet brings the room back.
  await s.go(`/r/${room}`); check("room page: shows it, with who posted it", (await s.says("Sunny room")) && (await s.says(`Ojas, ${AGE}`)) && !(await s.wide()));
  await s.tap("Ask about this room"); await s.page.getByRole("textbox", { name: /few words/ }).fill("Hi! I make great chai."); await s.tap("Send request");
  check("ask: says it was sent", await s.says("Request sent. Ojas has 48 hours to answer.")); check("room page: remembers", await s.says(/They have 48 hours/));
  await o.tap(/^Rooms/, false); check("ask: the owner sees it", (await o.says("Hi! I make great chai.", 12_000)) && (await o.says(`Sana, ${AGE}`)) && await o.says(/4[78]h \d+m left/));
  await o.page.getByRole("button", { name: "See Sana's profile" }).click(); check("ask: no private details", !/Secret|2000/.test(await o.page.locator("dialog[open]").innerText())); await o.page.keyboard.press("Escape"); await o.page.waitForTimeout(400);
  await o.tap("Accept Sana"); check("answer: says yes", (await o.says("It's a yes")) && await o.says(/You and Sana can chat about Sunny room now/)); await o.link("Send a message").click(); await o.page.waitForURL("**/chats/*");
  check("chat: shows the room, and room questions", (await o.says("Sunny room")) && await o.says("Hi! When would you like to see the room?"));
  await o.page.getByRole("textbox", { name: /^Message / }).fill("Come by on Sunday"); await o.tap("Send");
  await s.go("/chats"); check("answer: celebrated with the seeker", await s.says(/Ojas said yes about Sunny room/)); await s.tap("Later"); await s.page.waitForTimeout(500); await s.tap(/^Rooms/, false); check("answer: the seeker can say hi", (await s.says("Accepted, say hi", 12_000)) && await s.says("Come by on Sunday", 12_000));
  await s.go(`/r/${room}`); check("room page: says they said yes", await s.says("They said yes. Open chat"));
  // A whole place hides age and lifestyle.
  await s.go(`/r/${house}`); await s.tap("Ask about this room"); await s.tap("Send request"); await s.says(/Request sent/); await o.go("/chats"); await o.tap(/^Rooms/, false); await o.says("Whole house", 12_000);
  const card = o.page.locator("article", { hasText: "For Whole house" }); check("ask: a whole place hides age and lifestyle", !/, \d\d|Vegetarian|Gujarati|match/i.test(await card.innerText()), await card.innerText().catch(() => "none"));
  await o.tap("Decline Sana"); check("answer: a kind no", await o.says("Declined. We'll let Sana know kindly."));
  await s.go("/homies"); const bell = s.page.getByRole("link", { name: /^Notifications/ }).filter({ visible: true }), fresh = s.page.getByRole("link", { name: /^Notifications, \d+ new$/ }).filter({ visible: true });
  await fresh.waitFor({ timeout: 8000 }).catch(() => {}); check("bell: counts what's new", await fresh.isVisible());
  await bell.click(); check("bell: opens all notifications", await s.says(/said yes about Sunny room/)); await s.page.waitForTimeout(800);
  await s.page.getByRole("link", { name: "Back to Homies" }).click(); await s.page.waitForURL("**/homies").catch(() => {}); await bell.waitFor(); check("bell: back to the same tab, nothing new left", s.page.url().endsWith("/homies") && !(await fresh.isVisible()));
  await s.go("/me/notifications"); check("notifications: yes and no", (await s.says(/said yes about Sunny room/)) && await s.says(/Whole house wasn.t a fit/));
  // Taking one back.
  await s.go("/rooms"); await s.page.waitForTimeout(500); check("rooms: only the one left to ask about", (await top()) === "Quiet basement"); await s.tap("Request"); await s.says("Ask about this room"); await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(600);
  check("ask: closing without sending brings it back", (await top()) === "Quiet basement"); await s.tap("Request"); await s.tap("Send request"); await s.says(/Request sent/); await s.tap("Undo"); await s.page.waitForTimeout(1200);
  check("ask: undo takes it back", (await supabase.rows("select status from public.room_requests where room = $1", [third]))[0].status === "withdrawn" && (await top().catch(() => "")) === "Quiet basement", await top().catch(() => "none"));
  await s.go("/me/saved"); check("saved: shows it", await s.says("Sunny room")); await s.page.getByRole("button", { name: /^Remove Sunny/ }).click(); check("saved: and lets go", await s.says("Nothing saved yet"));
  // A shared link, before signing in.
  await supabase.add("linked@example.com", { ...LIFE, name: "Lina" });
  const v = await open(`/r/${room}`); check("shared link: a visitor starts at Welcome and sees nothing of the room", new URL(v.page.url()).pathname === "/" && !/Sunny room|Ojas/.test(await v.page.content()), v.page.url());
  await logIn(v.page, "linked@example.com"); await v.page.waitForURL(`**/r/${room}`).catch(() => {}); check("shared link: logging in opens the room they came for", await v.says("Sunny room"), v.page.url());
  check("shared link: its photo opens", await v.page.locator("ul img").first().evaluate((i) => i.complete && i.naturalWidth > 0 || new Promise((r) => { i.onload = () => r(true); i.onerror = () => r(false); })));
  check("shared link: has a preview card", (await v.page.locator('meta[property="og:title"]').getAttribute("content", { timeout: 4000 }).catch(() => "")).includes("Sunny room"));
  await supabase.rows("update public.rooms set status = 'paused' where id = $1", [room]); await v.page.reload(); check("shared link: closes with the room", await v.says("This room isn't open any more"));
  await Promise.all([s, o, v].map((x) => x.context.close()));
}

/** Sharing a story, a tagged homie saying yes, likes, and taking it down. */
async function stories() {
  const [x, y] = [await supabase.add("asha@example.com", { ...LIFE, name: "Asha" }), await supabase.add("bela@example.com", { ...LIFE, name: "Bela" })].sort();
  await supabase.add("cara@example.com", { ...LIFE, name: "Cara" });
  await supabase.rows("insert into public.matches (a, b, a_seen, b_seen) values ($1, $2, true, true)", [x, y]);
  const a = await open("/share-story", "asha@example.com"), { page } = a;
  await a.says("How did you find"); await a.tap("Share story"); check("story: says what's missing", (await a.says("Give it a short title.")) && await a.says("Pick a city from the list."));
  await page.getByLabel("Title").fill("We bonded over chai"); await page.getByRole("textbox", { name: "Your story" }).fill("We matched on a Tuesday and moved in by the weekend."); await page.getByLabel("City", { exact: true }).fill("Brampton"); await a.pick("Chai buddies");
  await page.locator("input[type=file]").setInputFiles(await photo("us", "#c86428")); await a.seen(page.getByAltText("Your photo")); await page.getByLabel("Who's it with?").selectOption("Bela");
  check("story: nothing is wider than the phone", !(await a.wide())); await a.tap("Share story"); check("story: waits for the tagged homie", await a.says("Sent to your homie"));
  const [{ id }] = await supabase.rows("select id from public.stories"), v = await open(`/s/${id}`, "cara@example.com"); check("story: nobody sees it yet", !(await v.says("We bonded over chai", 1500)));
  const b = await open("/me/notifications", "bela@example.com"); check("story: Bela hears about it", await b.says(/tagged you in a story/)); await b.link(/tagged you in a story/).click(); await b.tap("OK to share"); check("story: and says yes", await b.says("Shared. Thank you both!"));
  await v.page.reload(); check("story: now anyone can read it", (await v.says("We bonded over chai")) && await v.says("Asha and Bela, Brampton"));
  await b.go("/stories"); await b.page.getByRole("button", { name: "Like We bonded over chai" }).click(); await b.page.waitForTimeout(700); check("story: a like is kept", (await supabase.rows("select 1 from public.story_likes")).length === 1);
  await b.page.reload(); check("story: and shows after a reload", (await b.page.getByRole("button", { name: "Like We bonded over chai" }).getAttribute("aria-pressed")) === "true");
  
  await b.page.getByRole("button", { name: /^Report We bonded/ }).click(); await b.page.getByRole("radio").first().click(); await b.tap("Send report"); check("story: can be reported", (await b.says(/Report sent/)) && (await supabase.rows("select 1 from public.reports where story = $1", [id])).length === 1);
  await b.go("/me/stories"); await b.tap("Remove my name"); check("story: Bela can take their name off", await b.says("Your name is off that story."));
  await a.go("/me/stories"); await a.tap("Delete"); await a.page.locator("dialog[open]").getByRole("button", { name: "Delete" }).click(); check("story: deleted, photo too", (await a.says("Story deleted.")) && (await supabase.rows("select 1 from storage.objects where bucket_id = 'story-photos'")).length === 0);
  await Promise.all([a, b, v].map((t) => t.context.close()));
}

/** Settings, help, deleting an account, pausing one, and the admin area. */
async function account() {
  const admin = await supabase.add("admin@example.com", { ...LIFE, name: "Admin" }), rude = await supabase.add("rude@example.com", { ...LIFE, name: "Rude" }), leaver = await supabase.add("leaver@example.com", { ...LIFE, name: "Lina" });
  await supabase.rows("insert into public.admins select $1", [admin]); await listing(rude, { title: "Too good to be true" }); await listing(leaver, { title: "Lina's room" });
  const l = await open("/me/settings", "leaver@example.com"); check("settings: my email", (await l.says("leaver@example.com")) && !(await l.page.getByText("Reports, people and listings").count())); check("settings: fits a phone", !(await l.wide()));
  await l.go("/rooms"); await reach(l, "Too good to be true"); await l.page.getByRole("button", { name: "See details for Too good to be true" }).click(); await l.page.locator("dialog[open]").getByRole("button", { name: "Report" }).click(); await l.page.waitForTimeout(500); await l.page.getByRole("radio").first().click(); await l.tap("Send report"); check("report: a listing", await l.says(/Report sent/));
  await l.go("/help"); await l.page.getByRole("textbox", { name: "Your message" }).fill("How do I change my city?"); await l.tap("Send"); check("help: a message is sent", await l.says(/We'll answer by email/)); check("help: fits a phone", !(await l.wide()));
  const x = await open("/admin", "admin@example.com", { viewport: { width: 1280, height: 800 } }); check("admin: opens for an admin", await x.says("Reports to read"));
  await x.link("Help").click(); check("admin: reads help", (await x.says("How do I change my city?")) && await x.says("Answer leaver@example.com")); await x.tap("Mark as answered"); check("admin: and closes it", await x.says("No messages to read."));
  await x.link("Reports").click(); await x.says("Too good to be true"); await x.tap("Take listing down"); check("admin: takes a listing down", (await x.says("(taken down)")) && (await supabase.rows("select taken_down from public.rooms where owner = $1", [rude]))[0].taken_down);
  const r = await open("/homies", "rude@example.com"); await x.tap("Pause account"); await x.page.getByRole("textbox", { name: "Reason" }).fill("Asked for money before a visit"); await x.page.locator("dialog[open]").getByRole("button", { name: "Pause account" }).click(); check("admin: pauses an account", await x.says("Done."));
  await r.go("/homies"); check("paused: they are told why", (await r.says("Your account is paused", 15_000)) && await r.says("Asked for money before a visit"));
  await x.link("People").click(); await x.page.getByRole("searchbox").fill("rude"); await x.tap("Search"); await x.tap("Restore account"); check("admin: restores it", await x.says("Done.")); await r.go("/suspended"); await r.page.waitForURL("**/homies").catch(() => {}); check("restored: back in", r.page.url().endsWith("/homies"));
  await r.go("/admin"); check("admin: nobody else gets in", (await r.says("Nobody lives here")) && !/Reports to read/.test(await r.page.content()));
  // Changing the email: a code from each address, and nothing changes before both.
  const dialog = r.page.locator("dialog[open]"), fresh = "rude.new@example.com", mailOf = async () => (await supabase.rows("select email from auth.users where id = $1", [rude]))[0].email, codeBox = dialog.locator("input[autocomplete='one-time-code']");
  await r.go("/me/settings"); check("details: name, birthday and email", (await r.says(/^Rude, born [A-Z][a-z]+ \d+, \d{4}$/)) && await r.says("rude@example.com"));
  await r.page.getByRole("button", { name: /^Email/ }).click(); await dialog.getByLabel("New email").fill("nope"); await r.tap("Send codes"); check("email: a typo is caught", await r.says("Enter a valid email, like name@example.com."));
  await dialog.getByLabel("New email").fill("rude@example.com"); await r.tap("Send codes"); check("email: the same one is caught", await r.says("That's the email you already use."));
  await dialog.getByLabel("New email").fill("leaver@example.com"); await r.tap("Send codes"); check("email: one in use can't be taken", await r.says("We can't use that email. Try another one."));
  await dialog.getByLabel("New email").fill(" Rude.New@example.com "); await r.tap("Send codes"); check("email: asks for the new address's code", await r.says("Check your new email")); check("email: fits a phone", !(await r.wide()));
  await codeBox.fill("111111"); await r.tap("Continue"); check("email: a wrong code is refused", await r.says(/That code is wrong or has expired/));
  await codeBox.fill(CODE); await r.tap("Continue"); check("email: then the current address's code, with nothing changed yet", (await r.says("One more code")) && (await mailOf()) === "rude@example.com");
  await r.page.keyboard.press("Escape"); await r.page.waitForTimeout(500); await r.page.getByRole("button", { name: /^Email/ }).click(); check("email: closing it keeps the step", await r.says("One more code"));
  await codeBox.fill("654321"); await dialog.getByRole("button", { name: "Change email", exact: true }).click(); check("email: changed after both, and shown", (await r.says("Your email is changed.")) && (await r.says(fresh)) && (await mailOf()) === fresh);
  await r.go("/me/settings"); check("email: still signed in with the new one", (await r.says(fresh)) && await r.says(/^Rude, born /));
  // Changing a password, then leaving for good.
  await r.go("/me/settings"); await r.page.getByRole("button", { name: /^Change password/ }).click(); await r.tap("Email me a code"); await r.page.waitForURL("**/reset-password"); check("password: goes to the code, signed out", await r.seen(r.page.getByLabel(/code/i)));
  await r.page.locator("input[autocomplete='one-time-code']").first().fill(CODE); await r.tap("Verify code"); await r.page.getByLabel("New password", { exact: true }).fill("masala-and-mango"); await r.tap("Save password");
  check("password: the code and a new one are accepted", await waitFor(() => supabase.log.includes("PUT /auth/v1/user")), r.page.url());
  await l.go("/me/settings"); await l.page.getByRole("button", { name: /^Delete my account/ }).click(); check("delete: waits for the word", await l.button("Delete everything").isDisabled());
  await l.page.getByLabel("Type DELETE to confirm").fill("delete"); await l.tap("Delete everything"); await l.page.waitForURL(`${base}/`).catch(() => {});
  check("delete: everything is gone", l.page.url() === `${base}/` && (await supabase.rows("select 1 from auth.users where id = $1 union all select 1 from public.profiles where user_id = $1 union all select 1 from public.rooms where owner = $1 union all select 1 from storage.objects where name like $1 || '/%'", [leaver]).catch(async () => [1])).length === 0, l.page.url());
  check("delete: and signed out", !(await l.context.cookies()).some((c) => c.name.startsWith("sb-")));
  await Promise.all([l, x, r].map((t) => t.context.close()));
}

const groups = { posting, pasting, asking, stories, account }, only = process.argv.slice(2);
for (const [name, run] of Object.entries(groups)) if (!only.length || only.includes(name)) await run().catch(async (e) => { for (const [i, p] of pages.entries()) if (!p.isClosed()) await p.screenshot({ path: `.screens/stuck-${name}-${i}.png` }).catch(() => {}); check(`${name} finished`, false, e.message.split("\n").slice(0, 3).join(" ")); });
await browser.close(); app.kill(); supabase.close();
console.log(failed ? `\n${failed} failed` : "\nAll passed");
process.exit(failed ? 1 : 0);
