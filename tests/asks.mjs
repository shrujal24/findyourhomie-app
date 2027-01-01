// Tests Likes in the browser against our real database scripts: who shows up, who never does, and every answer.
// Needs a production build first, and PGlite (see db-server.mjs).
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { startDbServer } from "./db-server.mjs";

const PORT = Number(process.env.PORT ?? 3290), base = `http://localhost:${PORT}`, supabase = await startDbServer(PORT + 100);
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", SUPABASE_SECRET_KEY: "sb_secret_test", ACCOUNT_PREVIEW: "", SAMPLE_HOMIES: "" }, stdio: "ignore" });
for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || detail === "" ? "" : ` (${detail})`}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (what, ms = 10_000) => { for (let t = 0; t < ms; t += 200) { if (await what()) return true; await wait(200); } return false; };
const LIFE = { intents: ["need"], born: "2000-01-01", areas: ["brampton"], budget_min: 700, budget_max: 1000, food: ["veg"], languages: ["english"], bedtime: "early", tidiness: "super" };
const add = (name, more = {}) => supabase.add(`${name.toLowerCase()}@example.com`, { ...LIFE, name, ...more });

async function person(name, at) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true });
  await context.addInitScript(() => {
    localStorage.setItem("fyh-push-asked", "1"); sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1"); sessionStorage.setItem("fyh-install-asked", String(Date.now()));
    localStorage.setItem("fyh-quick", JSON.stringify({ day: new Date().toDateString(), asked: 99, later: {} }));
  });
  const page = await context.newPage(); page.setDefaultTimeout(10_000);
  page.on("pageerror", (e) => check(`no page error (${e.message.slice(0, 200)})`, false));
  await page.goto(`${base}/log-in`); await wait(500);
  await page.getByLabel("Email", { exact: true }).fill(`${name.toLowerCase()}@example.com`); await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
  await page.getByRole("button", { name: "Log in", exact: true }).click(); await page.waitForURL(`${base}/homies`);
  if (at !== "/homies") await page.goto(base + at);
  const see = (what) => what.filter({ visible: true }).first();
  return {
    page, says: (text) => see(page.getByText(text)).waitFor().then(() => true, () => false), shows: (text) => see(page.getByText(text)).isVisible(),
    tap: (name) => see(page.getByRole("button", { name, exact: true })).click(), card: (name) => page.getByRole("button", { name: `See ${name}'s profile` }),
    tab: (n) => see(page.getByRole("link", { name: n ? new RegExp(`^Likes\\s*, ${n} waiting$`) : /^Likes$/ })), shot: (name) => page.screenshot({ path: `.screens/asks-${name}.png` }),
  };
}
const notices = (to, who) => supabase.rows("select kind, seen, pushed from public.notices where to_user = $1 and who = $2 and kind = 'homie'", [to, who]);
/** What the app does for a swipe, as that person. */
const asPerson = async (me, sql) => { await supabase.rows("select set_config('test.me', $1, false)", [me]); try { return await supabase.rows(sql); } finally { await supabase.rows("select set_config('test.me', '', false)"); } };
const likes = (from, to, yes = true) => asPerson(from, `select public.swipe('${to}', ${yes}, ${yes}) as j`);

try {
  const maya = await add("Maya"), sana = await add("Sana"), tara = await add("Tara"), zoya = await add("Zoya"), omar = await add("Omar"), lena = await add("Lena", { looking_status: "found" });
  await supabase.rows("insert into public.swipes (from_user, to_user, likes) values ($1, $2, true)", [omar, maya]);

  const m = await person("Maya", "/likes");
  check("empty: says so, and leads somewhere", (await m.says("No likes waiting")) && (await m.page.getByRole("link", { name: "Find homies" }).isVisible())); await m.shot("empty");
  check("private: a pick from before this existed stays private", !(await m.shows("Omar")));

  // Sana picks Maya in the app itself.
  const s = await person("Sana", "/homies");
  await until(async () => (await s.page.getByRole("button", { name: "Homie", exact: true }).count()) > 0);
  for (let i = 0; i < 6 && !(await notices(maya, sana)).length; i++) { await s.tap("Homie").catch(() => s.page.reload()); await wait(1200); }
  check("pick: says they were told", await s.says(/^We told /)); check("pick: saved as a request", (await notices(maya, sana)).length === 1);
  await likes(tara, maya); await likes(tara, maya); await likes(zoya, maya); await likes(lena, maya);
  check("pick: twice is one notice", (await notices(maya, tara)).length === 1); check("pick: nobody hears from someone they can't see", (await notices(maya, lena)).length === 0);

  await m.page.goto(`${base}/homies`);
  check("tab: counts who is waiting", await m.tab(3).waitFor().then(() => true, () => false)); await wait(500); await m.shot("homies");
  await m.page.goto(`${base}/me`); await wait(900); await m.shot("me"); await m.page.getByRole("link", { name: /^Stories/ }).filter({ visible: true }).first().click(); await m.page.waitForURL(`${base}/stories`); check("stories: open from Me, and lead back", await m.page.getByRole("link", { name: "Back to Me" }).filter({ visible: true }).first().waitFor().then(() => true, () => false)); await wait(500); await m.shot("stories");
  await m.page.goto(`${base}/me/notifications`); check("bell: each of them, by name", (await m.says("Sana")) && (await m.says("Zoya")) && !(await m.shows("Omar"))); await m.shot("bell");
  await m.page.goto(`${base}/chats`); await m.tab(3).click(); await m.page.waitForURL(`${base}/likes`);
  check("page: everyone waiting, nobody else", (await m.card("Zoya").waitFor().then(() => true, () => false)) && (await m.page.getByRole("button", { name: /^See .* profile$/ }).count()) === 3); await wait(700); await m.shot("page");
  check("page: nothing wider than the phone", await m.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await m.page.setViewportSize({ width: 320, height: 640 }); await wait(300); await m.shot("page-320"); check("page: fits a small phone", await m.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await m.page.setViewportSize({ width: 390, height: 844 });

  // Pass, and take it back.
  await m.tap("Pass on Zoya"); check("pass: says it stays private", await m.says("You passed on Zoya. We won't tell them."));
  check("pass: gone from the page", await until(async () => !(await m.card("Zoya").count()))); check("pass: Zoya hears nothing", (await supabase.rows("select 1 from public.notices where to_user = $1 and who = $2", [zoya, maya])).length === 0);
  await m.tap("Undo"); check("pass: Undo brings them back", await m.card("Zoya").waitFor().then(() => true, () => false));

  // A failed save keeps them.
  supabase.control.fail = "swipe"; await m.tap("Say yes to Zoya"); check("offline: says it didn't save, and keeps them", (await m.says("That didn't save. Please try again.")) && (await m.card("Zoya").isVisible())); supabase.control.fail = null;

  // Yes, from the open profile.
  await m.card("Sana").click(); const sheet = m.page.getByRole("dialog").filter({ hasText: "Sana" }); await sheet.first().waitFor(); await wait(600); await m.shot("profile");
  await sheet.getByRole("button", { name: "Homie", exact: true }).click();
  const party = m.page.getByRole("dialog", { name: "It's a match." }); check("yes: it's a match at once", await party.waitFor().then(() => true, () => false)); await wait(900); await m.shot("match");
  const pair = await supabase.rows("select id from public.matches where least(a, b) = least($1::uuid, $2::uuid) and greatest(a, b) = greatest($1::uuid, $2::uuid)", [maya, sana]); check("yes: the chat exists", pair.length === 1);
  await m.tap("Keep swiping").catch(() => {}); check("yes: gone from the page", await until(async () => !(await m.card("Sana").count())));

  // One taken back.
  await asPerson(tara, `select public.undo_swipe('${maya}')`); check("taken back: leaves the bell", (await asPerson(maya, "select * from public.my_notices(true)")).every((n) => n.who_name !== "Tara"));
  await m.page.reload(); check("taken back: no longer waiting", (await m.card("Zoya").waitFor().then(() => true, () => false)) && !(await m.card("Tara").count()));
  await supabase.rows("update public.notices set pushed = true where to_user = $1 and who = $2", [maya, zoya]); await asPerson(zoya, `select public.undo_swipe('${maya}')`); await likes(zoya, maya);
  check("taken back: picking again can't ring twice", (await notices(maya, zoya)).length === 1);

  // Answered in the deck: the count goes with them.
  await m.page.goto(`${base}/homies`); await m.tab(1).waitFor(); for (let i = 0; i < 6 && (await m.tab(1).isVisible()); i++) { await m.page.getByRole("button", { name: "Pass", exact: true }).filter({ visible: true }).first().click().catch(() => {}); await wait(1200); }
  check("deck: an answer there settles the request", (await m.tab(0).isVisible()) && (await supabase.rows("select 1 from public.swipes where from_user = $1 and to_user = $2", [maya, zoya])).length === 1);

  // The version before this one asks without "tell" and "likes", and nothing changes for it.
  const gita = await add("Gita"), hema = await add("Hema"); await likes(hema, maya); await asPerson(gita, `select public.swipe('${maya}', true)`);
  check("older app: a pick there stays private", (await notices(maya, gita)).length === 0 && !(await asPerson(maya, "select * from public.homie_requests()")).some((h) => h.name === "Gita"));
  check("older app: never gets a notice it can't show", (await asPerson(maya, "select * from public.my_notices()")).every((n) => n.kind !== "homie") && (await asPerson(maya, "select * from public.my_notices(true)")).some((n) => n.kind === "homie"));

  await likes(maya, hema, false);
  // Blocking.
  await asPerson(maya, `select public.undo_swipe('${zoya}')`); await supabase.rows("insert into public.blocks (blocker, blocked) values ($1, $2)", [maya, zoya]);
  await m.page.goto(`${base}/likes`); check("block: they are gone here too", await m.says("No likes waiting"));
  const v = await (await browser.newContext()).newPage(); await v.goto(`${base}/likes`); check("visitor: sent to log in", await until(() => !v.url().endsWith("/likes")), v.url());
} catch (e) { check(`ran to the end (${e.message.slice(0, 300)})`, false); }
await browser.close(); app.kill(); supabase.close?.();
console.log(failed ? `${failed} failed` : "All good");
process.exit(failed ? 1 : 0);
