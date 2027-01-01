// Tests onboarding in a real browser, against a stand-in for Supabase (auth-server.mjs).
// Needs a production build first: npm run build && npm run test:onboarding
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { idOf, startAuthServer } from "./auth-server.mjs";

const PORT = 3260, base = `http://localhost:${PORT}`;
const supabase = await startAuthServer(PORT + 100);
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "sb_secret_test", VERCEL_ENV: "production", ACCOUNT_PREVIEW: "" },
  stdio: "ignore",
});
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
/** Waits up to 4 seconds for something to become true, and says whether it did. */
const eventually = async (ok) => { for (let i = 0; i < 40 && !(await ok()); i++) await new Promise((r) => setTimeout(r, 100)); return ok(); };
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || detail === "" ? "" : ` (${detail})`}`); };

async function person(email, options = {}) {
  supabase.users.set(email, { password: "chai-and-samosa", confirmed: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, ...options });
  await context.addInitScript(() => {
    sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1");
    window.shift = 0;
    new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => check(`no page error (${e.message})`, false));
  const id = idOf(email);
  const box = (name, role = "checkbox") => page.getByRole(role, { name, exact: true });
  const picked = () => page.locator("input:checked:visible").evaluateAll((all) => all.map((el) => el.value).join());
  const tap = (name) => page.getByRole("button", { name, exact: true }).click({ force: true });
  const lands = (path) => page.waitForURL(base + path, { timeout: 6000 }).then(() => true, () => false);
  const open = async (path) => { await page.goto(base + path); await page.locator("input:visible").first().waitFor({ timeout: 6000 }); await page.waitForTimeout(400); };
  const says = (text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  const saves = () => supabase.log.filter((l) => l.body?.user_id === id).length;
  await page.goto(`${base}/log-in`);
  await page.waitForTimeout(800);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await lands("/onboarding");
  return { context, page, id, box, picked, tap, lands, open, says, saves, row: () => supabase.profiles.get(id) };
}

async function newPerson() {
  const p = await person("new@example.com");
  await p.open("/onboarding");
  check("new: nothing is picked for them", (await p.picked()) === "");
  await p.tap("Continue");
  check("intent: Continue too early says why", (await p.says("Pick at least one to continue.")) && !p.saves());
  const reason = (name) => p.page.getByRole("checkbox", { name });
  for (const name of [/rent together/, /I need a room/, /room to fill/]) await reason(name).tap();
  check("intent: all three can be picked", (await p.picked()) === "need,have,together");
  await reason(/room to fill/).tap();
  check("intent: a second tap takes one off", (await p.picked()) === "need,together");
  await p.tap("Continue");
  check("intent: both answers saved, then on to basics", (await p.lands("/onboarding/about")) && p.row()?.intents.join() === "need,together");
  await basics(p);
  await looking(p);
  await p.box("Vegetarian").waitFor();
  check("food: starts empty, and the earlier answers are untouched", p.row().intents.join() === "need,together" && p.row().name === "Asha Rani" && p.row().budget_max === 1500);
  check("start: progress is shown, and there are only six questions and a photo", (await p.page.getByRole("progressbar").getAttribute("aria-valuenow")) === "63");
  check("food: nothing is picked", (await p.picked()) === "" && p.row().food === null);

  // Picture, words and ring each toggle the same checkbox, once.
  const tile = p.page.locator("label", { hasText: "Vegetarian" });
  const { x, y, width, height } = await tile.boundingBox();
  for (const [part, dx, dy] of [["picture", width / 2, height * 0.35], ["words", width / 2, height * 0.8], ["ring", width - 20, 20], ["corner", 14, height - 14]]) {
    const before = await p.box("Vegetarian").isChecked();
    await p.page.touchscreen.tap(x + dx, y + dy);
    check(`food: tapping the ${part} toggles once`, (await p.box("Vegetarian").isChecked()) !== before);
  }
  await p.box("Vegetarian").setChecked(true);
  await p.box("Non-veg").tap();
  await p.box("Halal").tap();
  await p.box("Halal").tap();
  check("food: each one toggles on its own", (await p.picked()) === "veg,nonveg");

  for (const [path, picks] of [["/onboarding/budget", ""], ["/onboarding/where", "brampton,ajax"], ["/onboarding/about", "woman"], ["/onboarding", "need,together"]]) {
    await p.tap("Back");
    await p.lands(path);
    await p.page.waitForTimeout(400);
    check(`back: ${path} still has its answer`, await eventually(async () => (await p.picked()) === picks), await p.picked());
  }
  for (const path of ["/onboarding/about", "/onboarding/where", "/onboarding/budget", "/onboarding/food"]) {
    await p.tap("Continue");
    await p.lands(path);
    await p.page.waitForTimeout(400);
  }
  await p.page.waitForTimeout(400);
  check("back: food picks that weren't saved yet are kept", (await p.picked()) === "veg,nonveg" && p.row().food === null);

  supabase.control.dataDelay = 700;
  const before = p.saves();
  const button = p.page.locator("footer button:visible");
  await button.dblclick();
  check("saving: the button shows it is working", (await button.getAttribute("aria-busy")) === "true");
  check("food: saved, then on", (await p.lands("/onboarding/languages")) && p.row().food.join() === "veg,nonveg");
  check("saving: a double tap saves once", p.saves() === before + 1, p.saves() - before);
  supabase.control.dataDelay = 0;
  check("food: saving it leaves the first answer alone", p.row().intents.join() === "need,together");
  check("no layout shift", (await p.page.evaluate(() => window.shift)) < 0.01, await p.page.evaluate(() => window.shift));

  await p.open("/onboarding/food");
  check("return: saved answers are restored", (await p.picked()) === "veg,nonveg");
  await p.box("Vegan").tap();
  await p.tap("Skip");
  check("skip: moves on and keeps what was saved", (await p.lands("/onboarding/languages")) && p.row().food.join() === "veg,nonveg");
  await p.page.goBack();
  await p.page.waitForTimeout(600);
  check("skip: coming back shows what is saved", (await p.picked()) === "veg,nonveg");

  await p.box("Vegetarian").tap();
  await p.box("Non-veg").tap();
  await p.tap("Continue");
  check("clearing: Continue with none saves an empty answer, unlike Skip", (await p.lands("/onboarding/languages")) && Array.isArray(p.row().food) && !p.row().food.length);
  await p.context.close();
}

/** Tell us about you. Leaves on where. */
async function basics(p) {
  const name = p.page.getByLabel("First name", { exact: true }), born = p.page.getByLabel("Date of birth", { exact: true });
  const focused = () => p.page.evaluate(() => document.activeElement.labels?.[0]?.textContent);
  await name.waitFor();
  await p.page.waitForTimeout(400);
  check("about: starts empty", (await name.inputValue()) === "" && (await born.inputValue()) === "" && (await p.picked()) === "");
  const before = p.saves();
  await p.tap("Continue");
  check("about: Continue too early marks every gap", (await p.says("Add your first name.")) && (await p.says("Add your date of birth.")) && (await p.says("Pick one.")) && p.saves() === before);
  check("about: and goes to the first one", (await focused()) === "First name");
  await name.fill("   ");
  check("about: spaces are not a name", await p.says("Add your first name."));
  await name.fill("  Asha   Rani ");
  await p.box("Woman", "radio").tap();
  const year = new Date().getUTCFullYear();
  await born.fill(`${year - 17}-01-01`);
  check("about: under 18 is told why", await p.says("You need to be 18 or older"));
  await p.tap("Continue");
  check("about: and can't go on", (await focused()) === "Date of birth" && p.saves() === before);
  await born.fill("0202-05-14");
  check("about: a mistyped year is caught", await p.says("especially the year"));
  await born.fill("2002-05-14");
  check("about: the date reads the same on every phone", (await p.says("14 May 2002")) && (await p.says("We only show your age.")));
  check("about: can't be skipped", !(await p.page.getByRole("button", { name: "Skip" }).filter({ visible: true }).count()));
  await p.tap("Continue");
  check("about: saved, then on to where", (await p.lands("/onboarding/where")) && p.row().name === "Asha Rani" && p.row().born === "2002-05-14" && p.row().gender === "woman", JSON.stringify(p.row()));
}

/** Questions that come after the start open from Edit profile, one at a time, and go back there. */
async function later() {
  const p = await person("later@example.com"), { page } = p;
  supabase.profiles.set(p.id, { intents: ["need"], name: "Asha", born: "2000-01-01", gender: "woman", areas: ["brampton"] });
  await page.goto(`${base}/me/profile`);
  check("profile: lists answers, and what is missing", (await p.says("Brampton")) && (await page.getByText("Not added yet").count()) > 8);
  await page.getByRole("link", { name: /^What you do/ }).click();
  await p.box("Student", "radio").waitFor();
  await p.page.waitForTimeout(400);
  check("later: no progress bar, and it says Save", !(await page.getByRole("progressbar").filter({ visible: true }).count()) && (await page.getByRole("button", { name: "Save", exact: true }).isVisible()));
  await p.tap("Save");
  check("work: Save too early says why", (await p.says("Pick one to continue.")) && !p.row().occupation);
  await p.page.locator("label", { hasText: "Student" }).tap({ position: { x: 20, y: 20 } });
  await p.page.getByLabel("School or workplace").fill("  Humber Polytechnic ");
  await p.page.keyboard.press("Enter");
  check("work: Enter saves, then back to the profile", (await p.lands("/me/profile")) && p.row().occupation === "student" && p.row().workplace === "Humber Polytechnic", JSON.stringify(p.row()));
  check("profile: shows the new answer", await p.says("Student, Humber Polytechnic"));

  await p.open("/onboarding/when?from=profile");
  await p.tap("Save");
  check("when: Save too early says why", await p.says("Pick when."));
  await p.box("Pick a date", "radio").tap();
  const date = page.getByLabel("Date", { exact: true });
  await date.fill(inDays(-5));
  await p.box("6 to 12 months", "radio").tap();
  await p.tap("Save");
  check("when: a past date is caught", (await p.says("Pick today or later.")) && !p.row().move_when);
  const day = inDays(40);
  await date.fill(day);
  await p.tap("Save");
  check("when: saved, then back to the profile", (await p.lands("/me/profile")) && p.row().move_when === "date" && p.row().move_date === day && p.row().stay === "medium", JSON.stringify(p.row()));
  await p.open("/onboarding/bedtime?from=https://evil.example");
  await p.tap("Skip");
  check("later: a made-up return address is ignored", await p.lands("/me/profile"), page.url());
  await p.context.close();
}

/** Places near the phone, when it says where it is. */
async function nearby() {
  const away = async (email, latitude, longitude) => {
    const p = await person(email, { geolocation: { latitude, longitude }, permissions: ["geolocation"] });
    await p.open("/onboarding/where");
    return p;
  };
  const shown = (p) => p.page.locator("input[type=checkbox]:visible").evaluateAll((all) => all.map((el) => el.value).join());
  const surrey = await away("surrey@example.com", 49.19, -122.85);
  check("near me: offers the nearest cities without being asked", (await surrey.says("Showing places near you")) && (await shown(surrey)) === "surrey,burnaby,vancouver", await shown(surrey));
  check("near me: picks nothing for them, and nothing jumps", (await surrey.picked()) === "" && (await surrey.page.evaluate(() => window.shift)) < 0.02, await surrey.page.evaluate(() => window.shift));
  check("near me: the position is never sent", !JSON.stringify(supabase.log).includes("122.85"));
  await surrey.context.close();
  const delhi = await away("delhi@example.com", 28.61, 77.2);
  check("near me: far away keeps the usual places, and says so", (await delhi.says("We're not in your area yet.")) && (await shown(delhi)) === "brampton,mississauga,etobicoke", await shown(delhi));
  await delhi.context.close();
  const no = await person("no@example.com");
  await no.open("/onboarding/where");
  check("near me: a no changes nothing", (await no.says("Use my location")) && (await shown(no)) === "brampton,mississauga,etobicoke");
  await no.page.getByRole("button", { name: "Use my location" }).tap();
  check("near me: asking again after a no explains it", await no.says("Location is off for this site."));
  await no.context.close();
}

const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

/** Where and budget, for someone looking. Leaves on the food question. */
async function looking(p) {
  const { page } = p, city = page.getByRole("combobox", { name: "City or area" }), before = p.saves();
  await city.waitFor();
  await page.waitForTimeout(400);
  check("where: starts empty", (await p.picked()) === "");
  await p.tap("Continue");
  check("where: Continue too early says why", (await p.says("Pick at least one place.")) && p.saves() === before);
  await p.box("Brampton").tap();
  await city.fill("aj");
  await page.getByRole("option", { name: /Ajax/ }).tap();
  check("where: search finds a city and picks it", (await p.picked()) === "brampton,ajax" && (await city.inputValue()) === "");
  await city.fill("brampton");
  check("where: one already picked says so", await p.says("Brampton is already picked."));
  await city.fill("Zzz");
  check("where: no match is explained", await p.says("We don't have that one yet"));
  await city.fill("ham");
  await page.keyboard.press("Enter");
  check("where: Enter picks the first match", (await p.picked()).includes("hamilton"));
  await p.box("Hamilton").tap();
  check("where: an unticked one stays on show", (await p.box("Hamilton").isVisible()) && (await p.picked()) === "brampton,ajax");
  await page.getByLabel("Commute to").fill("  Humber Polytechnic ");
  await p.tap("Continue");
  check("where: saved, then on to budget", (await p.lands("/onboarding/budget")) && p.row().areas.join() === "brampton,ajax" && p.row().commute === "Humber Polytechnic");

  const low = page.getByRole("textbox", { name: /^Lowest/ }), high = page.getByRole("textbox", { name: /^Highest/ });
  await low.waitFor();
  await page.waitForTimeout(400);
  await low.fill("1410");
  await low.blur();
  check("budget: typed the wrong way round, it is put in order", (await low.inputValue()) === "$1,000" && (await high.inputValue()) === "$1,400", `${await low.inputValue()} ${await high.inputValue()}`);
  await page.getByRole("slider", { name: "Budget, minimum" }).focus();
  await page.keyboard.press("ArrowLeft");
  check("budget: the slider and the amounts agree", (await low.inputValue()) === "$975");
  await high.tap();
  await page.keyboard.type("1500");
  check("budget: typing replaces the old amount", (await high.inputValue()) === "$1500", await high.inputValue());
  await p.tap("Continue");
  check("budget: saved while still typing, then on to food", (await p.lands("/onboarding/food")) && p.row().budget_min === 975 && p.row().budget_max === 1500, JSON.stringify(p.row()));
}

/** The lifestyle quiz: languages, then six habits with one answer each. */
async function quiz() {
  const p = await person("quiz@example.com");
  const { page } = p;
  supabase.profiles.set(p.id, { intents: ["need"], name: "Quinn", born: "2000-01-01", areas: ["brampton"], food: ["veg"], occupation: "student" });
  await p.open("/onboarding/languages");
  const before = p.saves();
  check("languages: starts empty", (await p.picked()) === "");
  await p.tap("Continue");
  check("languages: Continue too early says why", (await p.says("Pick at least one, or skip.")) && p.saves() === before);
  await p.box("English").tap();
  await p.box("Gujarati").tap();
  const sheet = page.getByRole("dialog", { name: "More languages" });
  await page.getByRole("button", { name: "Add another" }).tap();
  await sheet.waitFor();
  await page.waitForTimeout(500);
  await sheet.getByRole("checkbox", { name: "Nepali" }).tap();
  await sheet.getByRole("checkbox", { name: "Kannada" }).tap();
  await sheet.getByRole("checkbox", { name: "Kannada" }).tap();
  await sheet.getByRole("button", { name: "Done" }).tap();
  await sheet.waitFor({ state: "hidden" });
  check("languages: an added one joins the others, an unticked one stays on show", (await p.picked()) === "english,gujarati,nepali" && (await p.box("Kannada").isVisible()), await p.picked());
  await p.tap("Continue");
  check("languages: saved, then on to a photo", (await p.lands("/onboarding/photo")) && p.row().languages.join() === "english,gujarati,nepali");
  await page.getByRole("button", { name: "Add a photo" }).first().waitFor();
  await page.waitForTimeout(400);
  await p.tap("Continue");
  check("photo: Continue without one says why", (await p.says("Add a photo, or skip for now.")) && page.url().endsWith("/photo"));
  await page.locator("input[type=file]").setInputFiles({ name: "me.jpg", mimeType: "image/jpeg", buffer: await sharp({ create: { width: 900, height: 700, channels: 3, background: "#208040" } }).jpeg().toBuffer() });
  await page.getByAltText("Your main photo").waitFor();
  await p.tap("Continue");
  check("photo: saved, then all set with it on show", (await p.lands("/onboarding/all-set")) && Boolean(p.row().photo) && await page.getByRole("region", { name: "Your profile" }).locator("img").first().waitFor({ timeout: 5000 }).then(() => true, () => false));

  const steps = [["bedtime", "Around midnight", "midnight"], ["tidiness", "Relaxed", "relaxed"], ["guests", "Love hosting", "hosting"], ["smoking", "Neither", "neither"], ["pets", "I have one", "have"], ["work-from", "A mix", "mix"]];
  const tops = [];
  for (const [i, [path, label, id]] of steps.entries()) {
    const column = path === "work-from" ? "work_from" : path, next = "/me/profile";
    await p.open(`/onboarding/${path}?from=profile`);
    await p.box(label, "radio").waitFor();
    await page.waitForTimeout(400);
    tops.push(Math.round((await page.locator("label:visible").first().boundingBox()).y));
    const empty = (await p.picked()) === "";
    if (i === 0) { await p.tap("Save"); check("habit: Save too early says why", (await p.says("Pick one, or skip.")) && !p.row().bedtime); }
    await page.locator("label:visible input").first().tap();
    await p.box(label, "radio").tap();
    const one = (await p.picked()) === id;
    await p.tap("Save");
    check(`${path}: starts empty, takes one answer, saves it and goes back`, empty && one && (await p.lands(next)) && p.row()[column] === id, `${empty} ${one} ${p.row()[column]} ${page.url()}`);
  }
  check("habits: the answers sit in the same place on every question", new Set(tops).size === 1, tops.join());
  check("quiz: earlier answers are untouched", p.row().food.join() === "veg" && p.row().occupation === "student" && p.row().languages.length === 3);
  check("quiz: no layout shift", (await page.evaluate(() => window.shift)) < 0.01, await page.evaluate(() => window.shift));
  await p.open("/onboarding/pets");
  check("return: a habit is restored", (await p.picked()) === "have");
  await p.box("Prefer no pets", "radio").tap();
  await p.tap("Skip");
  check("skip: a habit keeps what was saved", (await p.lands("/me/profile")) && p.row().pets === "have");
  await p.open("/onboarding/languages");
  check("return: languages are restored, added ones too", (await p.picked()) === "english,gujarati,nepali", await p.picked());
  await p.context.close();
}

/** Someone with a room sees the room questions, and only those. */
async function roomToFill() {
  const p = await person("room@example.com");
  const { page } = p;
  supabase.profiles.set(p.id, { intents: ["have"], name: "Dev", born: "1999-12-31", gender: "man", occupation: "working", workplace: null, room_city: "mississauga", room_area: "Cooksville" });
  await p.open("/onboarding/about");
  await p.tap("Continue");
  check("room: two questions, then a photo", await p.lands("/onboarding/photo"));
  await p.tap("Skip");
  check("room: which can be skipped, then on to posting it", (await p.lands("/onboarding/all-set")) && (await page.getByRole("link", { name: "Post my room" }).getAttribute("href")) === "/post-room");
  await p.open("/onboarding/room-where");
  const city = page.getByRole("combobox", { name: "City" });
  await city.waitFor();
  await page.waitForTimeout(400);
  check("room: what was saved is restored", (await city.inputValue()) === "Mississauga" && (await page.getByLabel("Area").inputValue()) === "Cooksville" && (await p.says("Your exact address stays private.")));
  await city.fill("Somewhere");
  await p.tap("Save");
  check("room: a city we don't know can't be saved", (await p.says("Pick a city from the list.")) && p.row().room_city === "mississauga");
  await city.fill("richmond hill");
  await p.tap("Save");
  check("room: a name typed in full counts", (await p.lands("/me/profile")) && p.row().room_city === "richmond-hill");
  await p.open("/onboarding/room-when");
  await p.box("It's free now", "radio").tap();
  await p.box("Not sure", "radio").tap();
  await p.tap("Save");
  check("room: when is kept apart from their own move", (await p.lands("/me/profile")) && p.row().room_when === "soon" && p.row().room_date === null && !p.row().move_when);
  await p.open("/onboarding/rent");
  const rent = page.getByRole("textbox", { name: /^Monthly rent/ });
  await rent.waitFor();
  await page.waitForTimeout(400);
  await rent.fill("50");
  await p.tap("Save");
  check("rent: an unlikely amount is caught", (await p.says("Enter an amount from")) && !p.row().rent);
  await rent.fill("1950");
  await page.keyboard.press("Enter");
  check("rent: Enter saves, then back to the profile", (await p.lands("/me/profile")) && p.row().rent === 1950, JSON.stringify(p.row()));
  await p.open("/onboarding/rent");
  check("rent: comes back as an amount", (await rent.inputValue()) === "$1,950");
  await page.goto(`${base}/me`);
  check("me: shows the room", await p.says("Room in Richmond Hill, $1,950"));
  supabase.profiles.set(p.id, { ...p.row(), intents: ["need", "have"] });
  await p.open("/onboarding/about");
  await p.tap("Continue");
  check("both: someone who also needs a room is asked where", await p.lands("/onboarding/where"));
  await p.context.close();
}

/** Someone who skips, comes back, and clears what they no longer want to share. */
async function skipping() {
  const p = await person("skip@example.com");
  supabase.profiles.set(p.id, { intents: ["need"], food: null, name: "Dev", born: "1999-12-31", gender: "unsaid", occupation: "working", workplace: "A bakery" });
  await p.open("/onboarding/about");
  const name = p.page.getByLabel("First name", { exact: true });
  check("return: basics are restored", (await name.inputValue()) === "Dev" && (await p.says("31 December 1999")) && (await p.picked()) === "unsaid");
  await name.fill("Someone else");
  await p.tap("Back");
  check("back: basics keep what was saved", (await p.lands("/onboarding")) && p.row().name === "Dev");
  await p.open("/onboarding/work");
  const place = p.page.getByLabel("School or workplace");
  check("return: work is restored", (await place.inputValue()) === "A bakery" && (await p.picked()) === "working");
  await place.fill("");
  await p.tap("Save");
  check("work: an emptied workplace is removed", (await p.lands("/me/profile")) && p.row().workplace === null && p.row().occupation === "working");
  await p.context.close();
}

async function troubles() {
  const p = await person("trouble@example.com");
  supabase.profiles.set(p.id, { intents: ["need"], food: ["halal"] });
  await p.open("/onboarding/food");
  await p.box("Vegan").tap();
  // Only this person's calls fail, because the other tests share the server.
  await p.page.route("**/onboarding/food", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await p.tap("Continue");
  check("save fails: says so and keeps the picks", (await p.says("couldn't save that")) && (await p.picked()) === "halal,vegan" && p.page.url().endsWith("/food"));
  check("save fails: nothing was changed", p.row().food.join() === "halal");
  await p.page.unroute("**/onboarding/food");
  await p.context.setOffline(true);
  await p.tap("Continue");
  check("offline: says so", await p.says("You're offline"));
  await p.context.setOffline(false);
  await p.tap("Continue");
  check("retry: works, with the same picks", (await p.lands("/onboarding/languages")) && p.row().food.join() === "halal,vegan");

  await p.open("/onboarding/food");
  await p.context.clearCookies();
  await p.tap("Continue");
  check("signed out while answering: offers Log in", (await p.says("You've been signed out")) && (await p.page.locator("[role=alert]").getByRole("link", { name: "Log in" }).isVisible()));
  await p.page.goto(`${base}/onboarding/food`);
  check("signed out: onboarding asks to log in", await p.lands("/log-in"));
  await p.context.close();
}

/** The optional photo, and the Me page that shows the answers. */
async function photoAndMe() {
  const p = await person("photo@example.com");
  supabase.profiles.set(p.id, { intents: ["need"], deal_breakers: [], about_meal: "Rajma chawal", areas: ["brampton"], move_when: "soon", stay: "long", budget_min: 800, budget_max: 1000, food: ["veg", "vegan"], languages: ["english"], bedtime: "late", tidiness: "enough", guests: "often", smoking: "neither", pets: "happy", work_from: "mix", name: "Dev", born: "2000-01-01", gender: "man", occupation: "student", workplace: "Humber Polytechnic" });
  const { page } = p, input = page.locator("input[type=file]"), row = () => supabase.profiles.get(p.id);
  const picture = (color, size = 2400) => sharp({ create: { width: size, height: size * 0.75, channels: 3, background: color } }).withExif({ IFD0: { Copyright: "secret-place" } }).jpeg().toBuffer();
  const pick = async (buffer, mimeType = "image/jpeg") => { await input.setInputFiles({ name: "me.jpg", mimeType, buffer }); };
  const main = page.getByAltText("Your main photo"), tile = (n) => page.getByRole("button", { name: `Remove photo ${n}`, exact: true });
  const card = page.getByRole("region", { name: "Profile preview" });
  const openPhoto = async () => { await page.goto(`${base}/onboarding/photo?from=profile`); await page.getByRole("button", { name: "Add a photo" }).first().waitFor(); await page.waitForTimeout(500); };
  const mineOf = () => [...supabase.files.keys()].filter((name) => name.startsWith(p.id)).length;
  const stored = () => [row().photo, ...(row().more_photos ?? [])].filter(Boolean);
  const until = async (ok) => { for (let i = 0; i < 150 && !ok(); i++) await page.waitForTimeout(100); return ok(); };

  await page.goto(`${base}/me`);
  await card.waitFor();
  const words = await card.innerText();
  check("me: shows the person's own answers, not the sample", words.includes(`Dev, ${new Date().getUTCFullYear() - 2000}`) && words.includes("Student, Humber Polytechnic") && words.includes("Brampton, $800 to $1,000") && !(await page.getByText("Aarav").count()), words);
  check("me: nothing moves when the profile arrives", (await page.evaluate(() => window.shift)) < 0.002, await page.evaluate(() => window.shift));
  check("me: strength counts real answers", words.includes("94%"), words);
  await card.getByRole("link", { name: "Add a photo" }).click();
  check("me: leads to what is missing", await p.lands("/onboarding/photo?from=me"));
  await page.waitForTimeout(500);

  const before = p.saves();
  await p.tap("Save");
  check("photos: optional, so Save goes back to Me and saves nothing", (await p.lands("/me")) && p.saves() === before);
  await openPhoto();
  await pick(Buffer.from("not a photo"));
  check("photos: a file that won't open is explained", (await p.says("couldn't open that photo")) && !(await main.count()));
  supabase.control.fileFail = true;
  await pick(await picture("#2060c0"));
  check("photos: a failed upload says so on its tile", (await p.says("Upload failed")) && !stored().length);
  await p.tap("Save");
  check("photos: Save doesn't leave a failed one behind", (await p.says("A photo didn't upload")) && page.url().endsWith("/photo?from=profile"));
  supabase.control.fileFail = false;
  await p.tap("Try again");
  await main.waitFor();
  await until(() => stored().length === 1);
  const first = row().photo, sent = supabase.files.get(first), size = await sharp(sent).metadata();
  check("photos: Try again works, in the person's own folder, made smaller", first.startsWith(`${p.id}/`) && size.width === 1080 && sent.length < 900_000, `${size.width} ${sent.length}`);
  check("photos: hidden details such as the place are left out", !sent.includes("secret-place"));
  check("photos: the main one's colour is saved for the card", row().photo_hue > 200 && row().photo_hue < 290, row().photo_hue);

  await input.setInputFiles(await Promise.all(["#208040", "#c02020", "#c0a020", "#8020c0", "#20c0c0", "#888888", "#222222"].map(async (color, i) => ({ name: `${i}.jpg`, mimeType: "image/jpeg", buffer: await picture(color, 300) }))));
  check("photos: more than six are not taken, and it says so", await p.says("We took the first 5"));
  await until(() => stored().length === 6);
  await page.waitForTimeout(400);
  check("photos: several at once are all saved, the main one stays", stored().length === 6 && row().photo === first && mineOf() === 6 && !(await page.getByRole("button", { name: "Add a photo" }).count()), stored().length);
  const third = stored()[2];
  await page.getByRole("button", { name: "Make photo 3 the main one" }).click();
  check("photos: another can be the main one, with its own colour", (await until(() => row().photo === third)) && stored().length === 6 && (row().photo_hue < 40 || row().photo_hue > 330), row().photo_hue);
  await tile(1).click();
  check("photos: removing the main one makes the next one main", (await until(() => stored().length === 5 && row().photo === first && row().photo_hue > 200 && row().photo_hue < 290)) && (await until(() => !supabase.files.has(third))), `${row().photo_hue}`);
  supabase.control.dataFailFor = p.id;
  await tile(2).click();
  check("photos: one that couldn't be removed comes back", (await p.says("We couldn't save that")) && (await tile(5).isVisible()) && stored().length === 5);
  supabase.control.dataFailFor = null;
  await openPhoto();
  check("return: photos are restored in order", (await eventually(async () => (await page.locator("li img:visible").count()) === 5)) && (await main.getAttribute("src")).endsWith(first.split("/")[1]));
  await page.waitForFunction(() => [...document.querySelectorAll("li img")].every((i) => i.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
  check("return: and every one opens", await page.locator("li img:visible").evaluateAll((all) => all.every((i) => i.naturalWidth > 0)));

  await page.goto(`${base}/me`);
  await page.waitForFunction(() => [...document.querySelectorAll("section img")].some((i) => i.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
  check("me: shows the main photo, and 100%", (await card.locator("img").evaluate((i) => i.naturalWidth > 0).catch(() => false)) && (await card.innerText()).includes("100%"));
  const front = await card.locator("img").boundingBox(), screen = page.viewportSize();
  check("me: the photo is as wide as the phone, from the top", front.x === 0 && front.y === 0 && front.width === screen.width && front.height > screen.height * 0.4, JSON.stringify(front));
  await page.getByRole("button", { name: "See my profile as others do" }).click(); await page.waitForTimeout(600);
  const seen = page.locator("dialog[open]"), about = await seen.innerText();
  check("me: the eye shows what others see, and nothing private", /This is what other people see/.test(about) && /Dev, /.test(about) && !/Humber|% match|Where you match/.test(about) && (await seen.locator("img").count()) > 1, about.replace(/\n/g, " | "));
  await seen.getByRole("button", { name: "Back" }).click(); await page.waitForTimeout(500); check("me: and closes again", (await page.locator("dialog[open]").count()) === 0);
  const stranger = await browser.newContext();
  check("photos: nobody else can open one", (await stranger.request.get(`${base}/my-photo?v=${first.split("/")[1]}`)).status() === 404);
  await stranger.close();

  await openPhoto();
  for (let left = 5; left > 0; left--) { await tile(1).click(); await until(() => stored().length === left - 1); await page.waitForTimeout(100); }
  check("photos: all can be removed, and the files go too", row().photo === null && row().photo_hue === null && !stored().length && !mineOf(), stored().length);
  await p.context.close();
}

/** Deal-breakers, a few lines, notifications and the finished profile. */
async function finish() {
  const p = await person("finish@example.com");
  const { page } = p;
  // A browser that can ask. The answer is ours, so no real question appears.
  await page.addInitScript(() => { window.Notification = class { static permission = sessionStorage.getItem("asked") ?? "default"; static async requestPermission() { sessionStorage.setItem("asked", "granted"); return (this.permission = "granted"); } }; });
  supabase.profiles.set(p.id, { intents: ["need"], areas: ["brampton"], budget_min: 800, budget_max: 1000, name: "Dev", born: "2000-01-01", tidiness: "enough", pets: "happy", languages: ["english", "hindi", "gujarati"] });
  await p.open("/onboarding/deal-breakers");
  check("deal-breakers: starts empty", (await p.picked()) === "" && (await p.says("0 of 3")));
  for (const name of ["Smoke-free home", "Quiet home", "Tidy home"]) await p.box(name).tap();
  // Marked as unavailable, so the test has to insist. A person can simply tap it.
  await p.box("No pets").tap({ force: true });
  check("deal-breakers: a fourth is refused, and it says why", (await p.picked()) === "smokefree,quiet,tidy" && (await p.says("Take one off to swap.")));
  await p.box("Quiet home").tap();
  await p.box("No pets").tap();
  await p.tap("Save");
  check("deal-breakers: swapped, saved, then back to the profile", (await p.lands("/me/profile")) && p.row().deal_breakers.join() === "smokefree,tidy,nopets", p.row().deal_breakers?.join());

  await p.open("/onboarding/about-me");
  await p.box("My perfect Sunday…").tap();
  const sunday = page.getByRole("textbox", { name: "My perfect Sunday…" });
  check("about me: ticking opens the box, ready to type", await sunday.evaluate((el) => el === document.activeElement));
  await sunday.fill("Call me on 647 555 0123");
  await p.tap("Save");
  check("about me: a phone number is kept out", (await p.says("Leave out phone numbers")) && !p.row().about_sunday);
  await sunday.fill("  Chai and a   slow brunch ");
  await p.box("I'm the roommate who…").tap();
  await page.getByRole("textbox", { name: "I'm the roommate who…" }).fill("makes dal");
  await p.box("I'm the roommate who…").tap();
  await p.box("I'm the roommate who…").tap();
  check("about me: unticking by mistake keeps the words", (await page.getByRole("textbox", { name: "I'm the roommate who…" }).inputValue()) === "makes dal");
  await p.box("I'm the roommate who…").tap();
  await p.tap("Save");
  check("about me: saves what is ticked, then back to the profile", (await p.lands("/me/profile")) && p.row().about_sunday === "Chai and a slow brunch" && p.row().about_roommate === null, JSON.stringify(p.row()));
  await page.goto(`${base}/onboarding/notifications`);
  await page.getByRole("button", { name: "Turn on notifications" }).waitFor();
  check("notifications: the browser isn't asked until they tap", !(await page.evaluate(() => sessionStorage.getItem("asked"))));
  await page.waitForTimeout(400);
  await p.tap("Turn on notifications");
  check("notifications: asks, then on to the end", (await p.lands("/onboarding/all-set")) && (await page.evaluate(() => sessionStorage.getItem("asked"))) === "granted");
  const done = page.getByRole("region", { name: "Your profile" });
  await done.waitFor();
  const words = await done.innerText();
  check("all set: shows the real answers", [`Dev, ${new Date().getUTCFullYear() - 2000}`, "Brampton", "$800 to $1,000", "Tidy enough", "Happy with pets", "Hindi", "Gujarati"].every((w) => words.includes(w)), words);
  await page.goto(`${base}/onboarding/notifications`);
  check("notifications: never asks someone twice", await p.lands("/onboarding/all-set"));
  const shared = "/r/00000000-0000-4000-8000-000000000001";
  for (const [value, href] of [[shared, shared], ["//evil.example", "/rooms"]]) {
    await p.context.addCookies([{ name: "fyh-link", value, url: base }]);
    await page.reload();
    check(`all set: ${value === shared ? "opens the shared room they came for" : "never leads off our site"}`, (await page.getByRole("link", { name: "Start exploring" }).getAttribute("href")) === href);
  }
  await page.getByRole("link", { name: "Start exploring" }).click();
  check("all set: someone who needs a room starts on Rooms", await p.lands("/rooms"));
  await p.context.close();
}

async function keyboard() {
  const p = await person("keys@example.com", { reducedMotion: "reduce", hasTouch: false });
  await p.open("/onboarding/food");
  const order = [];
  await p.page.locator("body").click({ position: { x: 2, y: 2 } });
  for (let i = 0; i < 9; i++) { await p.page.keyboard.press("Tab"); order.push(await p.page.evaluate(() => { const el = document.activeElement; return el.getAttribute("aria-label") ?? (el.closest("label") ?? el).textContent.trim(); })); }
  check("keyboard: Tab goes through in reading order", order.join() === "Back,Skip,Vegetarian,Eggetarian,Jain,Halal,Non-veg,Vegan,Continue", order.join());
  await p.box("Jain").focus();
  await p.page.keyboard.press("Space");
  check("keyboard: Space picks", (await p.picked()) === "jain");
  check("keyboard: the focused tile is outlined", await p.page.locator("label", { hasText: "Jain" }).evaluate((el) => getComputedStyle(el).outlineStyle === "solid"));
  check("screen reader: the group is named and described", await p.page.getByRole("group", { name: "What do you eat?" }).evaluate((el) => document.getElementById(el.getAttribute("aria-describedby")).textContent === "Pick all that fit."));
  check("screen reader: progress has a value", (await p.page.getByRole("progressbar").getAttribute("aria-valuenow")) === "63");
  check("reduced motion: nothing animates", await p.page.evaluate(() => document.getAnimations().every((a) => a.effect.getTiming().duration < 1)));
  await p.open("/onboarding");
  await p.page.getByRole("checkbox", { name: /I need a room/ }).focus();
  await p.page.keyboard.press("Space");
  await p.page.keyboard.press("Tab");
  await p.page.keyboard.press("Space");
  check("keyboard: Space picks several reasons", (await p.picked()) === "need,have");
  await p.open("/onboarding/work");
  await p.box("Student", "radio").focus();
  await p.page.keyboard.press("ArrowDown");
  check("keyboard: arrows move between single answers", (await p.picked()) === "working");
  await p.context.close();
}

/** Last and alone, because it breaks the database for everyone. */
async function databaseDown() {
  const p = await person("down@example.com");
  supabase.profiles.set(p.id, { intents: ["need"], food: ["veg"] });
  supabase.control.dataFail = true;
  await p.page.goto(`${base}/onboarding/food`);
  check("load fails: says so instead of showing an empty question", (await p.says("We couldn't load your answers")) && !(await p.page.locator("input:visible").count()));
  supabase.control.dataFail = false;
  await p.tap("Try again");
  await p.box("Vegetarian").waitFor({ timeout: 6000 }).catch(() => {});
  check("load fails: Try again brings the answers back", (await p.picked()) === "veg");
  supabase.control.dataFail = true;
  await p.tap("Continue");
  check("database down: the save error shows", await p.says("couldn't save that"));
  supabase.control.dataFail = false;
  await p.page.goto(`${base}/onboarding-preview/food`);
  check("production: the design preview is closed", await p.says("Nobody lives here"));
  await p.context.close();
}

try {
  for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
  await Promise.all([newPerson(), skipping(), troubles(), photoAndMe(), finish(), roomToFill(), nearby(), quiz(), later(), keyboard()]);
  await databaseDown();
} finally {
  await browser.close(); app.kill(); supabase.close();
}
console.log(failed ? `\n${failed} failed` : "\nAll onboarding checks pass");
process.exit(failed ? 1 : 0);
