// Tests swipes, matches and chat in real browsers, against a stand-in for Supabase (auth-server.mjs). Two people really
// match and talk to each other here. Needs a production build first: npm run build && npm run test:chat
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { idOf, startAuthServer } from "./auth-server.mjs";

const PORT = Number(process.env.PORT ?? 3280), base = `http://localhost:${PORT}`;
const supabase = await startAuthServer(PORT + 100);
const start = (port, more) => spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
  env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "sb_secret_test", VERCEL_ENV: "production", ACCOUNT_PREVIEW: "", ...more }, stdio: "ignore",
});
const up = async (port) => { for (let i = 0; i < 100 && !(await fetch(`http://localhost:${port}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200)); };
const app = start(PORT, { SAMPLE_HOMIES: "" });
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || detail === "" ? "" : ` (${detail})`}`); };

const LIFE = { intents: ["need"], born: "2000-01-01", areas: ["brampton"], budget_min: 700, budget_max: 1000, food: ["veg"], languages: ["english", "gujarati"], bedtime: "early", tidiness: "super", guests: "rarely", smoking: "neither", pets: "happy", work_from: "home", looking_status: "looking" };
const HIDDEN = { ...LIFE, looking_status: "found" };
const PRIVATE = { commute: "Secret Office", workplace: "Secret Works" };
function add(name, row = {}) { const id = randomUUID(); supabase.profiles.set(id, { ...HIDDEN, name, ...row }); return id; }
const jpg = await sharp({ create: { width: 900, height: 700, channels: 3, background: "#c86428" } }).jpeg().toBuffer();

async function visit(email, row, { at = "/homies", ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, ...options });
  await context.addInitScript(() => {
    sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1");
    window.shift = 0;
    new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => check(`no page error (${e.message.slice(0, 200)})`, false));
  const id = idOf(email);
  supabase.users.set(email, { password: "chai-and-samosa", confirmed: true });
  if (!supabase.profiles.has(id)) supabase.profiles.set(id, { ...row });
  await page.goto(`${base}/log-in`);
  await page.waitForTimeout(800);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL(`${base}/homies`, { timeout: 10_000 }).catch(() => {});
  if (at !== "/homies") await page.goto(base + at);
  const seen = (locator, timeout = 8000) => locator.filter({ visible: true }).first().waitFor({ timeout }).then(() => true, () => false);
  return {
    page, context, id, seen,
    says: (text, timeout) => seen(page.getByText(text), timeout),
    top: () => page.locator("div:not([inert]) > article h2").first().innerText({ timeout: 8000 }).catch(() => ""),
    tap: (name, exact = true) => page.getByRole("button", { name, exact }).filter({ visible: true }).first().click(),
    write: async (text) => { await page.getByRole("textbox", { name: /^Message / }).fill(text); await page.getByRole("button", { name: "Send", exact: true }).click(); },
  };
}
const settle = (page, ms = 500) => page.waitForTimeout(ms);
const waitFor = async (what, ms = 6000) => { for (let t = 0; t < ms; t += 100) { if (what()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };

/** Two people who can see each other match, talk, and one leaves. */
async function together() {
  const soon = new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10);
  const day = new Date(`${soon}T00:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
  supabase.profiles.set(idOf("priya@example.com"), { ...LIFE, ...PRIVATE, name: "Priya", move_when: "date", move_date: soon });
  const a = await visit("mehul@example.com", { ...LIFE, name: "Mehul", move_when: "date", move_date: "2020-01-01" });
  check("move-in: shows on a real card", (await a.top()) === "Priya, 26" && (await a.page.locator("div:not([inert]) > article").first().innerText()).includes(day), await a.top());
  await a.tap("Homie");
  check("swipe: says what happens next", await a.says("We told Priya. If they say yes too, you can chat."));
  check("swipe: is saved", supabase.swipes.get(`${a.id}>${idOf("priya@example.com")}`) === true);
  await a.page.reload();
  check("swipe: they stay gone after a reload", await a.says("No homies to show yet"));

  const b = await visit("priya@example.com");
  const theirs = await b.page.locator("div:not([inert]) > article").first().innerText();
  check("swipe: nobody is told who picked them", (await b.top()) === "Mehul, 26" && !/picked you|likes you/i.test(await b.page.innerText("body")));
  check("move-in: a day that has passed is left out", !/Jan 1|2020/.test(theirs), theirs);
  await b.tap("Homie");
  const party = b.page.getByRole("dialog", { name: "It's a match." });
  check("match: the second person sees it at once", await b.seen(party));
  check("match: says who, and what they share", /You and Mehul both said yes/.test(await party.innerText()) && /Vegetarian/.test(await party.innerText()));
  await party.getByRole("link", { name: "Send a message" }).click();
  await b.page.waitForURL("**/chats/*");
  check("chat: opens on Say hi, with safety tips", (await b.says("Say hi to Mehul")) && (await b.says("Meet somewhere public first")));
  check("chat: fills a phone, without the tab bar", (await b.page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).count()) === 0);

  // The first person comes back to the app.
  await a.page.reload();
  const late = a.page.getByRole("dialog", { name: "It's a match." });
  check("match: the first person is told next time", await a.seen(late));
  await late.getByRole("button", { name: "Keep swiping" }).click();
  await settle(a.page, 1500);
  await a.page.reload();
  await settle(a.page, 1500);
  check("match: they are told only once", (await a.page.locator("dialog[open]").count()) === 0);

  await b.page.getByRole("button", { name: /go-to veg dinner/ }).click();
  const box = b.page.getByRole("textbox", { name: "Message Mehul" });
  check("chat: an icebreaker fills the box, and isn't sent", /veg dinner/.test(await box.inputValue()) && supabase.messages.length === 0);
  await b.tap("Send");
  check("chat: my message shows at once", await b.seen(b.page.getByRole("log").getByText(/veg dinner/), 500));
  check("chat: the box is ready for the next one", (await box.inputValue()) === "" && (await box.evaluate((e) => document.activeElement === e)));
  await waitFor(() => supabase.messages.length === 1);

  check("badge: one unread", await a.seen(a.page.getByRole("link", { name: /^Chats\s?, 1 unread/ }), 17_000));
  await a.page.getByRole("link", { name: /^Chats/ }).filter({ visible: true }).click();
  await a.page.waitForURL("**/chats");
  const row = a.page.getByRole("list", { name: "Chats" }).getByRole("link", { name: /Priya/ });
  check("list: shows the last message as unread", (await a.seen(row)) && /veg dinner/.test(await row.innerText()) && /unread/.test(await row.innerText()));
  await row.click();
  await a.page.waitForURL("**/chats/*");
  check("chat: the other person reads it", await a.seen(a.page.getByRole("log").getByText(/veg dinner/)));
  await a.write("Khichdi, always.\nYou?");
  check("chat: the answer arrives by itself", await b.seen(b.page.getByRole("log").getByText("Khichdi, always."), 5000));
  await a.write("Please send the deposit by e-transfer");
  check("safety: a word about money brings a reminder, only for who receives it", (await b.says("Never send money before", 5000)) && !(await a.page.getByText("Never send money before").count()));

  await b.page.getByLabel("Photo to send").setInputFiles({ name: "room.jpg", mimeType: "image/jpeg", buffer: jpg });
  const picture = (w) => w.page.getByRole("button", { name: "Open photo" }).locator("img");
  check("photo: arrives and opens for the other person", (await a.seen(picture(a), 7000)) && (await settle(a.page, 600), await picture(a).evaluate((i) => i.naturalWidth === 900)));
  const src = await picture(a).getAttribute("src");
  const out = await visit("stranger@example.com", { ...HIDDEN, name: "Stranger" });
  const open = supabase.matches[0].id;
  check("private: a stranger can't open the photo or the chat", (await out.page.request.get(base + src)).status() === 404 && (await out.page.request.get(`${base}/chat-messages?in=${open}`)).status() === 410);
  await out.page.goto(`${base}/chats/${open}`);
  check("private: a stranger sees that there is no such chat", await out.says("This chat has ended"));
  await out.context.close();
  const feed = await a.page.request.get(`${base}/chat-feed`).then((r) => r.text());
  check("private: nothing private in the list of chats", /Priya/.test(feed) && !/Secret|2000-01-01/.test(feed));

  await a.page.getByRole("link", { name: "Back to chats" }).click();
  await a.page.waitForURL("**/chats");
  await settle(a.page);
  check("badge: gone once read", (await a.page.getByRole("link", { name: /unread/ }).count()) === 0 && /Sent a photo/.test(await row.innerText()));
  await row.click();
  await a.page.waitForURL("**/chats/*");
  await a.page.getByRole("textbox").fill("Half a thought");
  await a.page.getByRole("link", { name: "Back to chats" }).click();
  await a.page.waitForURL("**/chats");
  await row.click();
  await settle(a.page);
  check("chat: what I was typing is still there", (await a.page.getByRole("textbox", { name: "Message Priya" }).inputValue()) === "Half a thought");

  // Reports and unmatching.
  await b.tap("Unmatch, block or report");
  await b.page.getByRole("button", { name: /^Report/ }).click();
  const send = b.page.getByRole("button", { name: "Send report" });
  check("report: needs a reason", await send.isDisabled());
  await b.page.getByRole("radio", { name: "Asking for money, or a scam" }).click();
  await b.page.getByRole("dialog").getByRole("textbox").fill("Asked for a deposit");
  await send.click();
  check("report: is sent", (await b.says("We'll look into it")) && supabase.reports[0]?.why === "scam" && supabase.reports[0].words === "Asked for a deposit");
  await b.tap("Not now");
  await settle(b.page);
  await b.tap("Unmatch, block or report");
  await b.page.locator("dialog[open]").getByRole("button", { name: /^Unmatch/ }).click();
  await b.page.getByRole("dialog").getByRole("button", { name: "Unmatch", exact: true }).click();
  await b.page.waitForURL("**/chats");
  check("unmatch: the chat is gone", (await b.says("No matches yet")) && supabase.matches[0].ended);
  check("unmatch: the other person's chat closes too", await a.says("This chat has ended", 5000));
  await a.context.close();
  await b.context.close();
}

/** Failures while swiping. */
async function swiping() {
  const w = await visit("sam@example.com", { ...HIDDEN, name: "Sam" });
  const one = add("Zoya", { looking_status: "looking", areas: ["halifax"] }), two = add("Yash", { looking_status: "looking", areas: ["halifax"] });
  await w.page.goto(`${base}/homies`);
  // Only these two, whoever else is around in the other tests.
  await w.page.getByRole("button", { name: /^Filters/ }).click();
  await w.page.locator("dialog[open] select").selectOption("halifax");
  await w.page.locator("dialog[open]").locator('[data-count="2"]').click();
  await settle(w.page);
  const first = await w.top(), id = first.startsWith("Zoya") ? one : two;
  supabase.control.chatFail = "swipe";
  await w.tap("Homie");
  check("swipe fails: the card comes back, and says so", (await w.says("is back in your deck")) && (await w.top()) === first);
  supabase.control.chatFail = null;
  await settle(w.page);
  await w.tap("Pass");
  await waitFor(() => supabase.swipes.has(`${w.id}>${id}`));
  await settle(w.page);
  await w.tap("Undo last swipe");
  await waitFor(() => !supabase.swipes.has(`${w.id}>${id}`));
  await settle(w.page);
  check("undo: brings the card back, here and on our server", (await w.top()) === first && !supabase.swipes.has(`${w.id}>${id}`));
  await w.tap("Homie");
  await w.says(/^(We told|You picked) /);
  await w.page.getByText("Undo", { exact: true }).click();
  await settle(w.page, 900);
  check("undo: works from the message too, straight after one swipe", (await w.top()) === first && !supabase.swipes.has(`${w.id}>${id}`), await w.top());
  await w.tap("Pass");
  await settle(w.page, 700);
  await w.tap("Homie");
  await settle(w.page, 700);
  check("end of the deck: says so", await w.says("You've seen everyone nearby"));
  await w.tap("Start again");
  await waitFor(() => !supabase.swipes.has(`${w.id}>${id}`));
  check("start again: brings back who I passed on, not who I picked", (await w.top()) === first && (await settle(w.page), await w.page.locator("article:visible").count()) === 1, await w.top());
  // From a profile, and blocking.
  await w.page.getByRole("button", { name: /^See .* profile$/ }).filter({ visible: true }).first().click();
  await settle(w.page);
  await w.page.locator("dialog[open]").getByRole("button", { name: "Block or report" }).click();
  await settle(w.page);
  await w.page.getByRole("button", { name: /^Block/ }).filter({ visible: true }).click();
  await w.page.locator("dialog[open]").getByRole("button", { name: /^Block / }).click();
  check("block: they leave the deck", (await w.says("is blocked")) && (await w.says("You've seen everyone nearby")) && supabase.blocks.some(([, them]) => them === id));
  for (const them of [one, two]) supabase.profiles.get(them).looking_status = "found";
  await w.context.close();
}

/** Long chats, lost connections and small screens. */
async function talking() {
  const email = "asha@example.com", me = idOf(email);
  supabase.profiles.set(me, { ...HIDDEN, name: "Asha" });
  const them = add("Kabir"), old = supabase.pair(me, them, [me, them]);
  for (let i = 1; i <= 120; i++) supabase.say(old.id, i % 3 ? them : me, `Line ${i}`);
  old.read[me] = supabase.messages.length;
  const w = await visit(email, null, { at: `/chats/${old.id}` });
  const log = w.page.getByRole("log"), scroller = log.locator("xpath=..");
  check("long chat: opens at the newest message", (await w.seen(log.getByText("Line 120", { exact: true }))) && (await scroller.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight)) < 5);
  check("long chat: only the newest page is loaded", (await log.getByRole("listitem").count()) === 50);
  await scroller.evaluate((e) => { e.scrollTop = 150; });
  const spot = () => log.getByText("Line 71", { exact: true }).evaluate((e) => e.getBoundingClientRect().top);
  const before = await spot();
  await w.seen(log.getByText("Line 25", { exact: true }).first(), 5000).catch(() => {});
  await waitFor(() => true);
  await settle(w.page, 700);
  check("long chat: earlier messages load without moving the page", (await log.getByRole("listitem").count()) >= 100 && Math.abs((await spot()) - before) < 90, `${await log.getByRole("listitem").count()}, ${before} -> ${await spot()}`);
  supabase.say(old.id, them, "Are you there?");
  check("long chat: a new message doesn't pull me down, it tells me", (await w.seen(w.page.getByRole("button", { name: "New message" }), 5000)) && !(await log.getByText("Are you there?").isVisible() && (await scroller.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight)) < 80));
  await w.tap("New message");
  await settle(w.page, 900);
  check("long chat: and takes me there", (await scroller.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight)) < 5);

  await w.context.setOffline(true);
  await w.write("From the subway");
  check("offline: the message stays, marked as not sent", await w.says("Not sent."));
  await w.context.setOffline(false);
  await w.tap("Try again");
  check("offline: Try again sends it once", (await waitFor(() => supabase.messages.some((m) => m.body === "From the subway"))) && (await settle(w.page, 600), await w.page.getByText("Not sent.").count()) === 0 && supabase.messages.filter((m) => m.body === "From the subway").length === 1);
  supabase.control.chatDelay = 700;
  for (const text of ["one", "two", "three"]) await w.write(text);
  await waitFor(() => supabase.messages.at(-1).body === "three", 9000);
  supabase.control.chatDelay = 0;
  await settle(w.page, 900);
  const shown = (await log.getByRole("listitem").allInnerTexts()).slice(-3).map((t) => t.replace("You:", "").trim().split("\n")[0].trim());
  check("slow: messages sent quickly stay in order, once each", shown.join() === "one,two,three" && supabase.messages.slice(-3).map((m) => m.body).join() === "one,two,three", shown.join());
  await w.write("x".repeat(400));
  await w.write("Bye <b>for</b> now");
  await settle(w.page, 500);
  check("text is shown as typed, never as code", await log.getByText("Bye <b>for</b> now").isVisible());
  for (const width of [320, 390, 768, 1024, 1440]) {
    await w.page.setViewportSize({ width, height: 700 });
    await settle(w.page, 300);
    const wide = await w.page.evaluate(() => document.documentElement.scrollWidth - innerWidth), bar = await w.page.getByRole("textbox", { name: "Message Kabir" }).boundingBox();
    check(`layout: fits at ${width}`, wide <= 0 && bar.y + bar.height <= 700 && bar.width > 150, `${wide}, ${JSON.stringify(bar)}`);
  }
  check("layout: the list sits beside the chat on wide screens", await w.page.getByRole("complementary", { name: "Your chats" }).isVisible());
  await w.page.setViewportSize({ width: 390, height: 844 });
  await w.page.reload();
  await w.seen(log.getByText("Bye <b>for</b> now"));
  await settle(w.page, 600);
  check("layout: nothing jumps while a chat loads", (await w.page.evaluate(() => window.shift)) < 0.02, await w.page.evaluate(() => window.shift));
  await w.context.close();
}

/** Nobody yet, samples and visitors. */
async function samples() {
  const at = PORT + 1, filled = start(at, { SAMPLE_HOMIES: "on" });
  try {
    const empty = await visit("nobody@example.com", { ...HIDDEN, name: "New" }, { at: "/chats" });
    check("no matches: says so honestly", (await empty.says("No matches yet")) && !/Diya/.test(await empty.page.content()));
    supabase.control.chatFail = true;
    await empty.page.reload();
    check("chats can't load: says so", await empty.says("We couldn't load your chats"));
    supabase.control.chatFail = null;
    await empty.tap("Try again");
    check("chats can't load: Try again works", await empty.says("No matches yet"));
    await up(at);
    await empty.page.goto(`http://localhost:${at}/chats`);
    check("samples: shown and labelled until the first match", (await empty.says("They go away with your first match.")) && (await empty.page.getByText("Sample", { exact: true }).filter({ visible: true }).count()) >= 2);
    check("samples: never count as unread", (await empty.page.getByRole("link", { name: /unread/ }).filter({ hasText: "Chats" }).count()) === 0);
    await empty.page.getByRole("link", { name: /Diya/ }).first().click();
    check("samples: the chat says it isn't real, and can't be written in", (await empty.says("This is a sample chat. Diya isn't a real person.")) && (await empty.page.getByRole("textbox").filter({ visible: true }).count()) === 0);
    const them = add("Real Rhea"), match = supabase.pair(idOf("nobody@example.com"), them, [idOf("nobody@example.com")]);
    supabase.say(match.id, them, "Hello!");
    await empty.page.goto(`http://localhost:${at}/chats`);
    check("samples: gone with the first real match", (await empty.says("Real Rhea")) && (await empty.page.getByText("Diya").filter({ visible: true }).count()) === 0);
    // Logging out must take every chat with it.
    await empty.page.goto(`${base}/chats`);
    await empty.says("Real Rhea");
    await empty.page.getByRole("link", { name: /^Me/ }).filter({ visible: true }).click();
    await empty.page.waitForURL("**/me");
    await empty.page.getByRole("button", { name: /^Log out/ }).click();
    await empty.page.waitForURL((url) => !url.pathname.startsWith("/me"), { timeout: 8000 }).catch(() => {});
    await settle(empty.page);
    await empty.page.evaluate(() => window.next.router.push("/chats"));
    await empty.page.waitForTimeout(1500);
    check("log out: chats are gone, and Welcome shows", new URL(empty.page.url()).pathname === "/" && !/Real Rhea/.test(await empty.page.innerText("body")));
    check("visitors: can't read anything", (await empty.page.request.get(`${base}/chat-feed`).then((r) => r.text())) === '{"visitor":true}' && (await empty.page.request.get(`${base}/chat-messages?in=${match.id}`)).status() === 401);
    await empty.page.goto(`${base}/chats/${match.id}`);
    check("visitors: are asked to log in", new URL(empty.page.url()).pathname === "/log-in", empty.page.url());
    await empty.context.close();
  } finally { filled.kill(); }
}

try {
  await up(PORT);
  const only = process.argv[2], all = { together, swiping, talking, samples };
  for (const [name, run] of Object.entries(all)) if (!only || only === name) await run();
} finally {
  await browser.close(); app.kill(); supabase.close();
}
console.log(failed ? `\n${failed} failed` : "\nAll chat checks pass");
process.exit(failed ? 1 : 0);
