// Tests real people in the Homies deck, in a real browser, against a stand-in for Supabase (auth-server.mjs).
// Needs a production build first: npm run build && npm run test:homies
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { idOf, startAuthServer } from "./auth-server.mjs";

const PORT = 3270, base = `http://localhost:${PORT}`;
const supabase = await startAuthServer(PORT + 100);
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "sb_secret_test", VERCEL_ENV: "production", ACCOUNT_PREVIEW: "", SAMPLE_HOMIES: "off" },
  stdio: "ignore",
});
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || detail === "" ? "" : ` (${detail})`}`); };

const PRIVATE = { born: "1999-03-07", gender: "unsaid", commute: "Secret Office", workplace: "Secret Works", occupation: "both", about_sunday: "Secret Sunday" };
const MINE = { intents: ["need"], name: "Mehul", born: "2000-01-01", areas: ["brampton"], budget_min: 700, budget_max: 1000, food: ["veg"], languages: ["english", "gujarati"], bedtime: "early", tidiness: "super", guests: "rarely", smoking: "neither", pets: "happy", work_from: "home" };
async function add(name, row = {}) {
  const id = randomUUID();
  supabase.profiles.set(id, { intents: ["need"], name, areas: ["brampton"], ...PRIVATE, ...row });
  return id;
}
const twin = await add("Aasha", { ...MINE, ...PRIVATE, name: "Aasha", areas: ["etobicoke", "brampton", "ajax"], languages: ["gujarati", "nepali", "english"], photo_hue: 215 });
const photo = `${twin}/${randomUUID()}.jpg`, extra = `${twin}/${randomUUID()}.jpg`;
Object.assign(supabase.profiles.get(twin), { gender: "woman", photo, more_photos: [extra] });
const jpg = await sharp({ create: { width: 600, height: 800, channels: 3, background: "#2060c0" } }).jpeg().toBuffer();
supabase.files.set(photo, jpg).set(extra, jpg);
await add("Bilal", { ...MINE, ...PRIVATE, name: "Bilal", gender: "man", smoking: "both", tidiness: "relaxed", bedtime: "late", food: ["nonveg"], budget_min: 300, budget_max: 380 });
await add("Chandni");
await add("Dev", { looking_status: "found" });

const QUIET = () => localStorage.setItem("fyh-quick", JSON.stringify({ day: new Date().toDateString(), asked: 99, later: {} }));
/** Passes card after card, noting each one, until `most` or the end of the deck. */
async function walk(page, most = 20) {
  const seen = [], card = page.locator("div:not([inert]) > article").first(), pass = page.getByRole("button", { name: "Pass", exact: true });
  while (seen.length < most && !(await pass.isDisabled())) {
    seen.push(await card.evaluate((e) => ({ name: e.querySelector("h2").innerText, sample: /Sample/.test(e.innerText), score: Number(e.innerText.match(/(\d+)%/)?.[1] ?? -1), tick: Boolean(e.querySelector('[aria-label="Verified"]')) })));
    const before = await card.elementHandle();
    await pass.click();
    await page.waitForFunction((e) => !e.isConnected, before, { timeout: 5000 });
    await page.waitForTimeout(150);
  }
  return seen;
}
async function visit(email, row, options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, ...options });
  await context.addInitScript(() => {
    sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1");
    window.shift = 0;
    new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  // The questions between swipes have their own test, so they stay away from the others.
  if (email !== "quick@example.com") await context.addInitScript(QUIET);
  const page = await context.newPage();
  page.on("pageerror", (e) => check(`no page error (${e.message})`, false));
  const says = (text) => page.getByText(text).filter({ visible: true }).first().waitFor({ timeout: 6000 }).then(() => true, () => false);
  const top = () => page.locator("div:not([inert]) > article h2").first().innerText({ timeout: 6000 }).catch(() => "");
  if (email) {
    supabase.users.set(email, { password: "chai-and-samosa", confirmed: true });
    if (row) supabase.profiles.set(idOf(email), { ...row });
    await page.goto(`${base}/log-in`);
    await page.waitForTimeout(800);
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.waitForURL(`${base}/homies`, { timeout: 8000 }).catch(() => {});
  }
  return { page, context, says, top, id: email && idOf(email) };
}
// People in these tests would otherwise turn up in each other's decks, so they are all hosts to others.
const host = { ...MINE, looking_status: "found" };

async function deck() {
  const { page, context, says, top } = await visit("mehul@example.com", host);
  check("deck: the closest match comes first", (await top()) === "Aasha, 26", await top());
  const card = page.locator("div:not([inert]) > article").first();
  const text = await card.innerText();
  check("deck: shows areas, budget and what we share", ["Etobicoke, Brampton +1", "$700 to $1,000", "Vegetarian", "Super tidy", "Where you match"].every((t) => text.includes(t)), text.replace(/\n/g, " | "));
  check("deck: no score on the card, and no made-up badges", !text.includes("%") && (await card.getByRole("img", { name: "Verified" }).count()) === 0);
  check("deck: nobody is marked as a sample, and no sample people", (await card.getByText("Sample").count()) === 0 && !(await page.content()).includes("Diya"));
  await page.waitForTimeout(600);
  check("deck: the main photo opens", await card.locator("img").first().evaluate((i) => i.complete && i.naturalWidth > 0));
  const sources = [await page.content(), await page.request.get(`${base}/homies`).then((r) => r.text()), await page.request.get(`${base}/homies`, { headers: { RSC: "1" } }).then((r) => r.text())].join();
  const leaks = Object.values(PRIVATE).filter((v) => v.length > 5 && sources.includes(v));
  check("private: nothing private reaches the browser", leaks.length === 0 && !sources.includes(extra.split("/")[1]), leaks.join());
  const get = (path) => page.request.get(`${base}/homie-photo?of=${path.replace("/", "&v=")}`).then((r) => r.status());
  check("private: extra photos stay closed", (await get(photo)) === 200 && (await get(extra)) === 404);
  check("private: odd photo addresses are refused", (await get("../x.jpg")) === 404 && (await page.request.get(`${base}/homie-photo?of=${twin}&v=../../x`).then((r) => r.status())) === 404);
  check("deck: nothing moved while loading", (await page.evaluate(() => window.shift)) < 0.02, await page.evaluate(() => window.shift));

  await page.getByRole("button", { name: "Homie", exact: true }).click();
  check("swipe: says that Aasha can't see someone who is hidden", await says("You picked Aasha, but they can't see you yet."));
  await page.waitForTimeout(500);
  const second = await top();
  await page.getByRole("link", { name: /^Chats/ }).click();
  await page.waitForURL("**/chats");
  const flashed = page.getByRole("status", { name: "Loading" }).waitFor({ timeout: 900 }).then(() => true, () => false);
  await page.getByRole("link", { name: /^Homies/ }).click();
  await page.waitForURL("**/homies");
  check("swipe: coming back shows people at once, with no placeholder", !(await flashed));
  check("swipe: the deck keeps its place across tabs", second !== "Aasha, 26" && (await top()) === second, `${second} / ${await top()}`);

  const names = await page.locator("article h2").allInnerTexts(), sheet = page.locator("dialog[open]");
  check("deck: only people still to decide on, and nobody who found their homie", names.sort().join() === "Bilal, 26,Chandni, 26", names.join());
  check("deck: no list, and no total anywhere", !(await page.getByRole("button", { name: "List" }).count()) && !/\d+ (homies|people)( match|$)/m.test((await page.locator("main:visible").first().innerText()).replace(/^.* found a room .*$/gm, "")));
  await page.getByRole("button", { name: /^Filters/ }).click();
  const fits = async (n) => (await sheet.locator("[data-count]").getAttribute("data-count")) === String(n);
  check("filters: the button doesn't say how many", await says("Show homies"));
  await sheet.locator("select").selectOption("ajax");
  check("filters: people already swiped aren't counted", (await says("No homies fit yet")) && await fits(0));
  await sheet.locator("select").selectOption("");
  const live = sheet.getByRole("group", { name: "I'd like to live with" });
  await live.getByRole("checkbox", { name: "Women" }).tap();
  check("gender: women only", (await fits(0)) && (await live.getByRole("status").innerText()) === "Some people haven't answered this yet");
  await live.getByRole("checkbox", { name: "Men", exact: true }).tap();
  check("gender: more than one can be picked", await fits(1));
  await live.getByRole("checkbox", { name: "Women" }).tap();
  await sheet.locator("[data-count]").click();
  await page.waitForTimeout(500);
  check("gender: only who was asked for is in the deck", (await page.locator("article h2").allInnerTexts()).join() === "Bilal, 26" && !/\bman\b|\bmale\b/i.test(await card.innerText()));
  await page.getByRole("button", { name: /^Filters/ }).click();
  await sheet.getByRole("button", { name: "Clear", exact: true }).click();
  await sheet.locator("[data-count]").click();
  await page.waitForTimeout(500);
  await walk(page, 1);
  check("deck: too little to go on means no score", (await top()) === "Chandni, 26" && (await card.getByRole("img", { name: /match/ }).count()) === 0, await top());
  await page.getByRole("button", { name: "See Chandni's profile" }).click();
  await page.waitForTimeout(400);
  check("details: only what they said", !/undefined|null|Where you match|Day to day/.test(await sheet.innerText()), await sheet.innerText());
  await page.keyboard.press("Escape");
  await context.close();
}

async function dealBreakers() {
  const { page, context, top } = await visit("strict@example.com", { ...host, deal_breakers: ["smokefree"] });
  await top();
  const names = (await walk(page)).map((c) => c.name);
  check("deal-breakers: hide a clash, never someone who hasn't said", names.join() === "Aasha, 26,Chandni, 26", names.join());
  await context.close();
}

async function hiding() {
  const { page, context, says, id } = await visit("hide@example.com", { ...MINE, name: "Hema", looking_status: "looking", intents: ["have"] });
  await page.goto(`${base}/me`);
  const row = page.getByRole("button", { name: /^Looking status/ });
  await row.click();
  check("status: says why a host isn't in the deck", await says("Homies is for people looking for a home."));
  check("status: says what others see", await says("They can filter by gender, but it isn't shown."));
  await page.getByRole("button", { name: /^Found my homie/ }).click();
  await page.waitForTimeout(900);
  check("status: is saved", supabase.profiles.get(id).looking_status === "found" && /Found my homie/.test(await row.innerText()));
  await page.reload();
  check("status: is still there after a reload", /Found my homie/.test(await row.innerText()));
  supabase.control.dataFailFor = id;
  await row.click();
  await page.getByRole("button", { name: /^Open to offers/ }).click();
  check("status: goes back when it can't be saved", (await says("We couldn't change your status.")) && /Found my homie/.test(await row.innerText()));
  supabase.control.dataFailFor = null;
  await context.close();
}

async function visitors() {
  const { page, context } = await visit();
  for (const tab of ["homies", "rooms", "chats", "stories", "me"]) {
    await page.goto(`${base}/${tab}`);
    check(`visitors: ${tab} starts at Welcome, with Sign up and Log in`, new URL(page.url()).pathname === "/" && (await page.getByRole("link", { name: "Sign up with email" }).filter({ visible: true }).first().isVisible()) && (await page.getByRole("link", { name: /Log in/ }).filter({ visible: true }).first().isVisible()), page.url());
  }
  for (const inside of ["me/saved", "me/listings", "post-room"]) {
    await page.goto(`${base}/${inside}`);
    check(`visitors: ${inside} asks to log in`, new URL(page.url()).pathname === "/log-in", page.url());
  }
  check("visitors: no real person reaches them", !(await page.content()).includes("Aasha"));
  check("visitors: can't open a photo", (await page.request.get(`${base}/homie-photo?of=${photo.replace("/", "&v=")}`).then((r) => r.status())) === 404);
  await context.close();
}

/** With samples on, as the app runs: real people first, then labelled made-up ones up to 100. */
async function filledUp() {
  const at = PORT + 1, filled = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(at)], { env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "sb_secret_test", VERCEL_ENV: "production", ACCOUNT_PREVIEW: "", SAMPLE_HOMIES: "" }, stdio: "ignore" });
  try {
    for (let i = 0; i < 100 && !(await fetch(`http://localhost:${at}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
    const { page, context, says } = await visit("filled@example.com", { ...host, deal_breakers: ["smokefree"] });
    await page.goto(`http://localhost:${at}/homies`); // Cookies are shared between ports.
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: /^Filters/ }).click();
    const total = Number(await page.locator("dialog[open] [data-count]").getAttribute("data-count"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    const rows = await walk(page, 14), fake = rows.slice(2);
    check("samples: real people come first, untagged", rows.slice(0, 2).map((r) => r.name).join() === "Aasha, 26,Chandni, 26" && !rows[0].sample && !rows[1].sample, JSON.stringify(rows.slice(0, 3)));
    check("samples: the rest are tagged and fill the deck", fake.every((r) => r.sample) && total > 50 && total <= 100, total);
    check("samples: best match first, all different names", fake.every((r, i) => !i || r.score <= fake[i - 1].score) && new Set(fake.map((r) => r.name.split(",")[0])).size === fake.length);
    check("samples: nobody made up has a blue tick", rows.every((r) => !r.tick));
    await page.locator("div:not([inert]) > article").first().getByRole("button").first().click();
    await page.waitForTimeout(400);
    check("samples: tagged in the full profile too", await page.locator("dialog[open]").getByText("Sample", { exact: true }).isVisible());
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "Homie", exact: true }).click();
    check("samples: picking one says it's a sample", await says("is a sample, so nothing was sent."));
    check("samples: the live site never shows the test photos", !(await page.request.get(`http://localhost:${at}/homies`).then((r) => r.text())).includes("sample-photo") && (await page.request.get(`http://localhost:${at}/sample-photo?n=1`)).status() === 404);
    await context.close();
    await quickQuestions(at);
  } finally { filled.kill(); }
}

/** Someone who only answered the start gets the rest one at a time, between swipes. */
async function quickQuestions(at) {
  const { page, context, says, top, id } = await visit("quick@example.com", { intents: ["need"], name: "Quin", born: "2000-01-01", areas: ["brampton"], budget_min: 700, budget_max: 1000, food: ["veg"], languages: ["english", "gujarati"], looking_status: "looking" }, { viewport: { width: 320, height: 568 } });
  await page.goto(`http://localhost:${at}/homies`);
  const row = () => supabase.profiles.get(id), pass = page.getByRole("button", { name: "Pass", exact: true }), card = page.getByRole("region", { name: "How tidy are you?" });
  const swipe = async (n) => { for (let i = 0; i < n; i++) { await pass.click(); await page.waitForTimeout(650); } };
  const shows = (locator) => locator.waitFor({ timeout: 4000 }).then(() => true, () => false);
  await page.locator("div:not([inert]) > article").first().getByRole("button", { name: /profile$/ }).click();
  check("start: the first profile already has a match score", await shows(page.getByText(/^\d+% match$/)));
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.waitForTimeout(500);
  await swipe(2);
  check("quick: not before they've had a look around", !(await card.count()));
  await swipe(1);
  check("quick: asks after three swipes", await shows(card));
  // Undo in the message brings the person back, so the question steps aside until the next swipe.
  await card.getByRole("button", { name: "Not now" }).waitFor();
  await page.evaluate(() => localStorage.removeItem("fyh-quick"));
  await page.reload();
  await page.waitForTimeout(900);
  await swipe(2);
  const picked = await top();
  await page.getByRole("button", { name: "Homie", exact: true }).click();
  await shows(card);
  await page.getByText("Undo", { exact: true }).click();
  await page.waitForTimeout(500);
  check("quick: undoing that swipe puts the question away and the person back", !(await card.count()) && (await top()) === picked, await top());
  await swipe(1);
  check("quick: and it comes back with the next swipe", await shows(card));
  const under = await page.locator("article h2").first().innerText();
  check("quick: swiping waits for it, and it has focus", (await pass.isDisabled()) && (await card.evaluate((el) => el === document.activeElement)));
  const box = await card.boundingBox(), last = card.getByRole("button", { name: "Not now" });
  check("quick: fits the smallest phone", box.x >= 0 && box.x + box.width <= 320 && (await card.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)) && (await last.isVisible()), await card.evaluate((el) => `${el.scrollHeight} ${el.clientHeight}`));
  for (const [width, height] of [[1536, 730], [390, 844], [320, 568]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(250); await page.screenshot({ path: `.screens/quick-${width}.png` }); }
  supabase.control.dataFailFor = id;
  await card.getByRole("button", { name: "Super tidy" }).click();
  check("quick: a failed save says so and stays", (await says("That didn't save. Tap it again.")) && !row().tidiness);
  supabase.control.dataFailFor = null;
  await card.getByRole("button", { name: "Super tidy" }).click();
  check("quick: one tap saves it", (await says("Got it. Your matches are updated.")) && row().tidiness === "super");
  check("quick: then it leaves by itself", (await card.waitFor({ state: "detached", timeout: 4000 }).then(() => true, () => false)) && !(await pass.isDisabled()) && Boolean(under));
  // One yes in between, since passing on everyone brings up deal-breakers instead.
  await swipe(3);
  await page.getByRole("button", { name: "Homie", exact: true }).click();
  await page.waitForTimeout(650);
  await swipe(2);
  const bed = page.getByRole("region", { name: "When do you go to bed?" });
  check("quick: the next one comes six swipes later", await shows(bed));
  await bed.getByRole("button", { name: "Not now" }).click();
  await page.waitForTimeout(300);
  check("quick: Not now closes it and saves nothing", !(await bed.count()) && !row().bedtime && Boolean(await top()));
  await swipe(6);
  const photoCard = page.getByRole("region", { name: "Anything you can't live with?" });
  check("quick: after many passes in a row, asks about deal-breakers", await shows(photoCard));
  await photoCard.getByRole("link").click();
  await page.waitForURL("**/onboarding/deal-breakers?from=homies");
  await page.waitForTimeout(500);
  await page.getByRole("checkbox", { name: "No pets" }).tap();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  check("quick: a bigger one opens its page and comes back", (await page.waitForURL("**/homies", { timeout: 6000 }).then(() => true, () => false)) && row().deal_breakers.join() === "nopets");
  for (const [width, height] of [[1536, 730], [390, 844], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto(`http://localhost:${at}/me/profile`);
    await page.waitForTimeout(700);
    check(`edit profile: fits ${width}`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: `.screens/hub-${width}.png`, fullPage: true });
  }
  await context.close();
}

/** Pages are kept for a few minutes, which must never carry one person's deck over to another visit. */
async function comingAndGoing() {
  const { page, context, top } = await visit("swap@example.com", host);
  await top();
  await page.getByRole("link", { name: /^Me/ }).click();
  await page.waitForURL("**/me");
  await page.getByRole("button", { name: /^Log out/ }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/me"), { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  // Move inside the app, because a full reload would hide the problem.
  await page.evaluate(() => window.next.router.push("/homies"));
  await page.waitForTimeout(1500);
  check("log out: real people are gone, and Welcome shows", new URL(page.url()).pathname === "/" && !(await page.locator("article h2:visible").allInnerTexts()).join().includes("Aasha"), page.url());
  await page.evaluate(() => window.next.router.push("/log-in"));
  await page.waitForURL("**/log-in");
  await page.waitForTimeout(800);
  await page.getByLabel("Email", { exact: true }).fill("swap@example.com");
  await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL("**/homies", { timeout: 8000 });
  await page.waitForTimeout(700);
  check("log in: real people are back", (await top()) === "Aasha, 26", await top());
  await context.close();
}

/** Last and alone, because it changes what everyone sees. */
async function troubles() {
  const { page, context, says, top } = await visit("late@example.com", host);
  await top();
  supabase.control.homiesFail = true;
  await page.goto(`${base}/homies`);
  check("load fails: says so, with no sample people", (await says("We couldn't load your homies")) && !(await page.content()).includes("Diya"));
  supabase.control.homiesFail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  check("load fails: Try again brings people back", (await top()) === "Aasha, 26");
  supabase.control.dataDelay = 1500;
  await page.goto(`${base}/homies`, { waitUntil: "commit" });
  check("slow: a placeholder shows while waiting", await page.getByRole("status", { name: "Loading" }).waitFor({ timeout: 1400 }).then(() => true, () => false));
  await top();
  check("slow: nothing moves when people arrive", (await page.evaluate(() => window.shift)) < 0.02, await page.evaluate(() => window.shift));
  supabase.control.dataDelay = 0;
  for (const p of supabase.profiles.values()) p.looking_status = "found";
  await page.goto(`${base}/homies`);
  check("empty: says so honestly", (await says("No homies to show yet")) && (await page.getByRole("button", { name: "Check again" }).isVisible()));
  Object.assign(supabase.profiles.get(idOf("late@example.com")), { looking_status: "looking", areas: null });
  await page.reload();
  check("unfinished: the area is asked before anything else", await page.waitForURL("**/onboarding/where?from=homies", { timeout: 6000 }).then(() => true, () => false), page.url());
  await context.close();
}

/** My own photo stands in for the Me icon. */
async function myFace() {
  const row = { ...MINE, name: "Mira", areas: ["halifax"] };
  const { page, context, id } = await visit("face@example.com", row), me = page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).getByRole("link", { name: /^Me/ });
  await me.locator("svg").waitFor({ timeout: 8000 }).catch(() => {});
  check("me tab: the icon, without a photo", (await me.locator("svg").count()) === 1 && (await me.locator("img").count()) === 0);
  const before = await me.boundingBox(), mine = `${id}/${randomUUID()}.jpg`;
  supabase.files.set(mine, jpg); supabase.profiles.get(id).photo = mine;
  await page.reload(); const face = me.locator("img"); await face.waitFor({ timeout: 8000 }).catch(() => {}); await page.waitForTimeout(800);
  const box = await face.boundingBox(), after = await me.boundingBox();
  check("me tab: my main photo, small and round", (await face.evaluate((i) => i.complete && i.naturalWidth > 0 && getComputedStyle(i.parentElement).borderRadius !== "0px")) && box.width === 28 && box.height === 28 && (await me.locator("svg").count()) === 0, JSON.stringify(box));
  check("me tab: nothing moved to fit it", before.x === after.x && before.width === after.width && before.height === after.height && (await page.evaluate(() => window.shift)) < 0.02);
  supabase.files.delete(mine); await page.route("**/my-photo**", (r) => r.fulfill({ status: 404 })); await page.reload(); await me.locator("svg").waitFor({ timeout: 8000 }).catch(() => {});
  check("me tab: back to the icon if the photo can't open", (await me.locator("svg").count()) === 1);
  await context.close();
}

try {
  for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
  await Promise.all([deck(), dealBreakers(), hiding(), visitors(), comingAndGoing()]);
  await filledUp();
  await myFace();
  await troubles();
} finally {
  await browser.close(); app.kill(); supabase.close();
}
console.log(failed ? `\n${failed} failed` : "\nAll Homies checks pass");
process.exit(failed ? 1 : 0);
