// Tests phone notifications from the tap that turns them on to what the phone shows, against our real database scripts and
// a stand-in for the phone makers' servers that opens each message with the phone's own key. Needs a production build first.
import { spawn } from "node:child_process";
import { createDecipheriv, createECDH, hkdfSync, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { newPrivateKey, publicKeyOf } from "../src/lib/web-push.ts";
import { startDbServer } from "./db-server.mjs";

const PORT = Number(process.env.PORT ?? 3270), base = `http://localhost:${PORT}`, key = newPrivateKey();
const supabase = await startDbServer(PORT + 100);

/** Every phone, by its address, with what it has shown. */
const phones = new Map(), hkdf = (salt, k, info, size) => Buffer.from(hkdfSync("sha256", k, salt, info, size));
const makers = createServer(async (req, res) => {
  const parts = []; for await (const p of req) parts.push(p);
  const phone = phones.get(req.url), body = Buffer.concat(parts);
  if (!phone || phone.answer !== 201) return res.writeHead(phone?.answer ?? 404).end();
  const salt = body.subarray(0, 16), theirs = body.subarray(21, 21 + body[20]), sealed = body.subarray(21 + body[20]);
  const shared = hkdf(phone.auth, phone.pair.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), phone.pair.getPublicKey(), theirs]), 32);
  const open = createDecipheriv("aes-128-gcm", hkdf(salt, shared, "Content-Encoding: aes128gcm\0", 16), hkdf(salt, shared, "Content-Encoding: nonce\0", 12));
  open.setAuthTag(sealed.subarray(-16));
  phone.notes.push({ ...JSON.parse(Buffer.concat([open.update(sealed.subarray(0, -16)), open.final()]).subarray(0, -1)), signed: req.headers.authorization.endsWith(`k=${publicKeyOf(key)}`) });
  res.writeHead(201).end();
}).listen(PORT + 200);

const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env: { ...process.env, SUPABASE_URL: `http://localhost:${PORT + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", SUPABASE_SECRET_KEY: "sb_secret_test", PUSH_PRIVATE_KEY: key, VERCEL_ENV: "production", ACCOUNT_PREVIEW: "", SAMPLE_HOMIES: "" }, stdio: "ignore" });
for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || detail === "" ? "" : ` (${detail})`}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (what, ms = 12_000) => { for (let t = 0; t < ms; t += 200) { if (await what()) return true; await wait(200); } return false; };
const LIFE = { intents: ["need"], born: "2000-01-01", areas: ["brampton"], budget_min: 700, budget_max: 1000, food: ["veg"], languages: ["english"], bedtime: "early", tidiness: "super" };

/** Someone on their own phone. The browser's question and address are stand-ins, everything after that is real. */
async function person(email, at, asked = true) {
  const pair = createECDH("prime256v1"), auth = randomBytes(16), path = `/phone/${email}`, phone = { pair, auth, notes: [], answer: 201 };
  pair.generateKeys(); phones.set(path, phone);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true });
  await context.addInitScript(([endpoint, p256dh, secret, asked]) => {
    if (asked) localStorage.setItem("fyh-push-asked", "1");
    sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1");
    localStorage.setItem("fyh-quick", JSON.stringify({ day: new Date().toDateString(), asked: 99, later: {} }));
    const has = (v) => (v === undefined ? localStorage.getItem("phone") : v ? localStorage.setItem("phone", "1") : localStorage.removeItem("phone"));
    const phone = { endpoint, options: {}, toJSON: () => ({ endpoint, keys: { p256dh, auth: secret } }), unsubscribe: async () => { has(false); return true; } };
    Object.defineProperty(navigator.serviceWorker, "ready", { get: async () => ({ pushManager: { getSubscription: async () => (has() ? phone : null), subscribe: async () => { has(true); return phone; } } }) });
    Object.defineProperty(Notification, "permission", { get: () => localStorage.getItem("said") ?? "default" });
    Notification.requestPermission = async () => { localStorage.setItem("said", "granted"); return "granted"; };
  }, [`http://localhost:${PORT + 200}${path}`, pair.getPublicKey().toString("base64url"), auth.toString("base64url"), asked]);
  const page = await context.newPage(); page.setDefaultTimeout(10_000);
  page.on("pageerror", (e) => check(`no page error (${e.message.slice(0, 200)})`, false));
  await page.goto(`${base}/log-in`); await page.waitForTimeout(500);
  await page.getByLabel("Email", { exact: true }).fill(email); await page.getByLabel("Password", { exact: true }).fill("chai-and-samosa");
  await page.getByRole("button", { name: "Log in", exact: true }).click(); await page.waitForURL(`${base}/homies`);
  await page.goto(base + at);
  const says = (text, timeout = 8000) => page.getByText(text).filter({ visible: true }).first().waitFor({ timeout }).then(() => true, () => false);
  return { page, context, phone, says, tap: (name) => page.getByRole("button", { name, exact: true }).filter({ visible: true }).first().click(), device: async () => (await supabase.rows("select 1 from public.push_devices where endpoint like $1", [`%${path}`])).length };
}
const flip = (p) => p.page.getByRole("switch", { name: "Phone notifications" });

try {
  const owner = await supabase.add("ojas@example.com", { ...LIFE, name: "Ojas", intents: ["have"] }), seeker = await supabase.add("sana@example.com", { ...LIFE, name: "Sana" }), third = await supabase.add("tara@example.com", { ...LIFE, name: "Tara", about_roommate: "always makes extra chai." });
  const room = async (title) => (await supabase.rows("insert into public.rooms (owner, kind, title, city, area, price, free_when, stay, photos, people, genders) values ($1, 'private', $2, 'brampton', 'Bramalea', 850, 'soon', 'long', $3, 2, '{woman}') returning id", [owner, title, [`${owner}/${crypto.randomUUID()}.jpg`]]).catch((e) => { check(`a room (${e.message})`, false); return [{}]; }))[0].id;
  const [sunny, quiet] = [await room("Sunny room"), await room("Quiet room")];
  const [o, s] = await Promise.all([person("ojas@example.com", "/me/settings"), person("sana@example.com", "/me/settings")]);

  // Turning on. It must ring for real before the app says so.
  o.phone.answer = 500; await flip(o).click();
  check("on: never said when the phone can't be reached", (await o.says("We couldn't turn them on")) && (await flip(o).getAttribute("aria-checked")) === "false" && !(await o.device()));
  o.phone.answer = 201; await flip(o).click();
  check("on: said once a real one got through", (await o.says("Notifications are on.")) && (await flip(o).getAttribute("aria-checked")) === "true" && (await o.device()) === 1 && o.phone.notes[0]?.title === "Notifications are on");
  check("on: signed with our key", o.phone.notes[0]?.signed);
  await flip(s).click(); await s.says("Notifications are on."); await s.page.reload(); await flip(s).waitFor();
  check("on: remembered after a reload", await until(async () => (await flip(s).getAttribute("aria-checked")) === "true"));

  // A room request, one taken back, and a yes.
  await s.page.goto(`${base}/r/${quiet}`); await s.tap("Ask about this room"); await s.tap("Send request"); await s.says(/Request sent/); await s.tap("Undo");
  await s.page.goto(`${base}/r/${sunny}`); await s.tap("Ask about this room"); await s.tap("Send request"); await s.says(/Request sent/);
  check("request: the owner's phone rings", await until(() => o.phone.notes.some((n) => n.title === "Sana asked about your room" && /Sunny room.*48 hours/.test(n.body))), JSON.stringify(o.phone.notes));
  check("request: one taken back stays silent", !o.phone.notes.some((n) => /Quiet/.test(n.body)));
  await o.page.goto(`${base}/chats#rooms`); check("request: a tap opens the rooms side", await o.says("Waiting for your answer"));
  await s.page.goto(`${base}/me`); await o.tap("Accept Sana");
  check("yes: celebrated with the owner", await o.page.getByRole("dialog", { name: "It's a yes." }).waitFor().then(() => true, () => false));
  check("yes: the seeker's phone rings", await until(() => s.phone.notes.some((n) => n.title === "Ojas said yes" && /Sunny room/.test(n.body))), JSON.stringify(s.phone.notes));
  await s.page.goto(`${base}/rooms`); const party = s.page.getByRole("dialog", { name: "It's a yes." });
  check("yes: celebrated with the seeker, on any tab", (await party.waitFor().then(() => true, () => false)) && /Ojas said yes about Sunny room/.test(await party.innerText()));
  await s.tap("Later"); await wait(800); await s.page.reload(); await wait(2000); check("yes: only once", !(await party.isVisible()));

  // Messages.
  const [{ id: chat }] = await supabase.rows("select id from public.matches where room = $1", [sunny]);
  await o.page.goto(`${base}/chats/${chat}`); await o.page.getByRole("textbox", { name: /^Message / }).fill("The door code is 4321"); await o.tap("Send");
  check("message: rings with a name, never the words", await until(() => s.phone.notes.some((n) => n.title === "Ojas" && n.body === "Sent you a message." && n.url === `/chats/${chat}`)) && !/4321/.test(JSON.stringify(s.phone.notes)), JSON.stringify(s.phone.notes.at(-1)));
  const before = o.phone.notes.length; await s.page.goto(`${base}/chats/${chat}`); await s.page.getByRole("textbox", { name: /^Message / }).fill("Thanks!"); await s.tap("Send"); await o.says("Thanks!"); await wait(7000);
  check("message: silent while the chat is open", o.phone.notes.length === before, JSON.stringify(o.phone.notes.at(-1)));

  // Rules in the database.
  const asMe = (sql) => supabase.db.transaction(async (tx) => { await tx.exec(`select set_config('test.me', '${third}', true); set local role authenticated`); return tx.query(sql); }).then(() => "allowed", (e) => e.code);
  check("rules: nobody can look up phones or send as someone else", (await asMe("select * from public.push_devices")) === "42501" && (await asMe(`select * from public.take_pushes('${owner}', false)`)) === "42501" && (await asMe("select public.forget_push_devices('{a}')")) === "42501");

  // Their own line shows on the card, for a match offer, then leaving.
  await s.page.goto(`${base}/homies`); check("card: shows their own line", await s.says("I'm the roommate who always makes extra chai."));
  s.phone.answer = 410; await o.page.goto(`${base}/chats/${chat}`); await s.page.goto(`${base}/homies`); await o.page.getByRole("textbox", { name: /^Message / }).fill("Still there?"); await o.tap("Send");
  check("gone: a phone that never answers again is forgotten", await until(async () => !(await s.device())));
  await o.page.goto(`${base}/me/settings`); await o.tap("Log out"); await o.page.waitForURL((u) => !u.pathname.startsWith("/me")).catch(() => {});
  check("log out: this phone stops ringing", !(await o.device()));

  // Offered after a match, not before.
  await supabase.rows("insert into public.swipes (from_user, to_user, likes) values ($1, $2, true)", [seeker, third]);
  const t = await person("tara@example.com", "/homies"), offer = t.page.getByRole("dialog", { name: "Want to know when they reply?" });
  await wait(2500); check("offer: not on arrival", !(await offer.isVisible()));
  await t.tap("Homie"); await t.tap("Keep swiping"); check("offer: after a match", await offer.waitFor().then(() => true, () => false));
  await offer.getByRole("button", { name: "Turn on notifications" }).click(); check("offer: turns them on", (await t.says("Notifications are on.")) && (await t.device()) === 1);

  // Someone taps Homie on Tara, whose phone is on now.
  await supabase.add("vera@example.com", { ...LIFE, name: "Vera" }); const v = await person("vera@example.com", "/homies"), asked = () => t.phone.notes.filter((n) => n.title === "Vera wants to be your homie");
  const told = async () => (await supabase.rows("select 1 from public.notices n join public.profiles p on p.user_id = n.who where n.kind = 'homie' and p.name = 'Vera' and n.to_user = $1", [third])).length > 0;
  for (let i = 0; i < 5 && !(await told()); i++) { await v.tap("Homie"); await wait(1200); }
  await v.tap("Undo"); await wait(7000); check("homie: one taken back stays silent", asked().length === 0);
  for (let i = 0; i < 5 && !(await told()); i++) { await v.tap("Homie"); await wait(1200); }
  check("homie: their phone rings, and leads to Likes", (await until(() => asked().length === 1)) && asked()[0]?.url === "/likes", JSON.stringify(t.phone.notes));

  // After every login: no, then yes the next time.
  await supabase.add("uma@example.com", { ...LIFE, name: "Uma" });
  const u = await person("uma@example.com", "/homies", false), ask = u.page.getByRole("dialog", { name: "Turn on notifications?" }), comes = () => ask.waitFor({ timeout: 9000 }).then(() => true, () => false);
  check("login: asks yes or no", await comes()); await wait(600); await u.page.screenshot({ path: ".screens/push-login.png" });
  await u.tap("No, thanks"); await u.page.reload(); await wait(4000);
  check("login: no means no until the next login", !(await ask.isVisible()) && (await u.device()) === 0);
  await u.page.goto(`${base}/me/settings`); await u.tap("Log out"); await u.page.waitForURL(`${base}/`); await u.page.goto(`${base}/log-in`); await wait(500);
  await u.page.getByLabel("Email", { exact: true }).fill("uma@example.com"); await u.page.getByLabel("Password", { exact: true }).fill("chai-and-samosa"); await u.tap("Log in"); await u.page.waitForURL(`${base}/homies`);
  check("login: asks again after logging in again", await comes());
  await u.tap("Yes, turn on"); check("login: yes turns them on", (await u.says("Notifications are on.")) && (await until(async () => (await u.device()) === 1)));
  await u.page.reload(); await wait(4000); check("login: not asked while they are on", !(await ask.isVisible()));
} catch (e) { check(`ran to the end (${e.message.slice(0, 300)})`, false); }

// The service worker itself, in a real browser: shows what arrives, and refuses to lead anywhere else.
{
  const context = await browser.newContext({ permissions: ["notifications"] }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await page.goto(`${base}/offline`); await page.evaluate(() => navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready));
  let id; cdp.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => { id = registrations.at(-1)?.registrationId ?? id; }); await cdp.send("ServiceWorker.enable"); await until(() => id, 4000);
  // Chrome without a window never lists what it shows, so this listens to the worker asking for it.
  const worker = context.serviceWorkers()[0]; await worker.evaluate(() => { self.shown = []; self.registration.showNotification = async (title, more) => { self.shown.push({ title, url: more.data.url }); }; });
  const send = (note) => cdp.send("ServiceWorker.deliverPushMessage", { origin: base, registrationId: id, data: JSON.stringify(note) }), shown = () => worker.evaluate(() => self.shown);
  await send({ title: "Notifications are on", url: "https://evil.example", tag: "hello" }); await until(async () => (await shown()).length === 1, 4000);
  await send({ title: "Ojas", url: "/chats/1", tag: "1" }); await wait(800);
  const all = await shown(); check("service worker: shows it, and only leads inside the app", all[0]?.title === "Notifications are on" && all[0].url === "/homies" && all.slice(1).every((n) => n.url === "/chats/1"), JSON.stringify(all));
}
await browser.close(); app.kill(); makers.close(); supabase.close();
console.log(failed ? `\n${failed} failed` : "\nAll push checks pass");
process.exit(failed ? 1 : 0);
