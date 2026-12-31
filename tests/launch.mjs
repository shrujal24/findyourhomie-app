// Tests the splash screen: when it shows, when it must not, and that it always gets out of the way.
// Needs a production build first: npm run build && npm run test:launch
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const PORT = 3190, base = `http://localhost:${PORT}`;
// Without keys the app opens on samples, so the tabs can be reached without an account.
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore", env: { ...process.env, SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "" } });
for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "pass" : "FAIL"}  ${name}${detail === "" ? "" : ` (${detail})`}`); };

// Records from inside the page, so the times don't include the test's own delays.
const watch = () => {
  addEventListener("pointerdown", () => (window.__log.tapped = performance.now()), true);
  addEventListener("animationend", (e) => { if (e.animationName.includes("unveil")) window.__log.named = performance.now(); }, true);
  window.__log = { shown: false, inert: false, cls: 0 };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__log.cls += e.value))).observe({ type: "layout-shift", buffered: true });
  new MutationObserver(() => {
    const s = document.getElementById("splash"), a = document.getElementById("app"), now = performance.now(), log = window.__log;
    if (!s?.dataset.phase) { if (log.shown) log.gone ??= now; return; }
    if (!log.shown) { log.shown = true; log.from = now; log.coloured = getComputedStyle(s).backgroundColor; }
    if (a?.inert) log.inert = true;
    if (s.dataset.phase === "play") log.play ??= now;
    if (s.dataset.phase === "out") { log.out ??= now; log.freed = !a.inert; }
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-phase"] });
};
async function phone(options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", ...options });
  await context.addInitScript(watch);
  const errors = [];
  const open = async (path) => { const page = await context.newPage(); page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text())); await page.goto(base + path, { waitUntil: "commit" }); return page; };
  return { context, open, errors };
}
const gone = (page, timeout = 11000) => page.waitForFunction(() => window.__log.gone && !document.getElementById("splash").checkVisibility(), null, { timeout }).then(() => page.evaluate(() => window.__log), () => null);
const shown = (page) => page.evaluate(() => window.__log.shown);

const tests = [
  async () => {
    const { open, errors } = await phone();
    const page = await open("/");
    const log = await gone(page);
    check("first launch: shows and leaves", !!log);
    check("first launch: starts in forest green", log?.coloured === "rgb(5, 43, 32)", log?.coloured);
    const took = Math.round(log.gone - log.play);
    check("first launch: about 5.2 seconds", took > 5000 && took < 5600, `${took} ms`);
    check("first launch: time to read the name", log.out - log.named > 1800, `${Math.round(log.out - log.named)} ms`);
    check("first launch: the page can't be used underneath, then can", log.inert && log.freed);
    check("first launch: nothing shifts", log.cls < 0.01, log.cls.toFixed(4));
    check("first launch: the phone's bars match the top of the page", await page.evaluate(() => document.querySelector("meta[name=theme-color]").content.toLowerCase() === "white"));
    await page.getByRole("button", { name: "Next" }).tap();
    await page.getByRole("link", { name: "Sign up with email" }).tap();
    await page.waitForURL(`${base}/sign-up`);
    await page.getByRole("link", { name: "Log in", exact: true }).tap();
    await page.waitForURL(`${base}/log-in`);
    check("moving between pages: no replay", !(await page.evaluate(() => document.getElementById("splash").checkVisibility())));
    await page.reload();
    check("reloading: no replay", !(await shown(page)));
    await page.goto(`${base}/homies`);
    await page.getByRole("link", { name: "Rooms" }).first().tap();
    await page.waitForURL(`${base}/rooms`);
    check("changing tabs: no replay", !(await shown(page)));
    const again = await open("/rooms");
    const second = await gone(again);
    const quick = Math.round(second.gone - second.play);
    check("later launch: gone in under 2 seconds", quick < 2000, `${quick} ms`);
    check("later launch: the name is there from the start", second.named === undefined && second.out - second.play > 1100, `${Math.round(second.out - second.play)} ms`);
    check("later launch: a deep link opens its own page", new URL(again.url()).pathname === "/rooms");
    check("no errors or hydration warnings", errors.length === 0, errors[0] ?? "");
  },
  async () => {
    const page = await (await phone()).open("/");
    await page.waitForFunction(() => window.__log.play);
    await page.touchscreen.tap(200, 700);
    const log = await gone(page);
    check("a tap skips it", log.out - log.tapped < 100 && log.gone - log.tapped < 800, `${Math.round(log.gone - log.tapped)} ms after the tap`);
    check("the tap doesn't press anything underneath", new URL(page.url()).pathname === "/");
  },
  async () => {
    const page = await (await phone({ reducedMotion: "reduce" })).open("/");
    const log = await gone(page);
    check("reduced motion: nothing moves, and it's gone at once", log.gone - log.play < 700, `${Math.round(log.gone - log.play)} ms`);
  },
  async () => {
    const { context, open } = await phone();
    await context.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
    const page = await open("/");
    const log = await gone(page);
    check("the app's code never arrives: it still leaves", !!log && log.freed && log.gone - log.from < 7900, log ? `${Math.round(log.gone - log.from)} ms` : "stuck");
  },
  async () => {
    const { context, open } = await phone();
    await context.route(/homie-mark/, () => {});
    const page = await open("/");
    const log = await gone(page);
    check("the logo never arrives: it still leaves", !!log, log ? `${Math.round(log.gone - log.from)} ms` : "stuck");
  },
  async () => {
    const page = await (await phone({ javaScriptEnabled: false })).open("/");
    await page.waitForLoadState("load");
    check("no JavaScript: the page is simply there", (await page.getByRole("link", { name: "Sign up with email" }).last().waitFor({ timeout: 5000 }).then(() => true, () => false)) && !(await page.locator("#splash").isVisible()));
  },
  async () => {
    const m = await fetch(`${base}/manifest.webmanifest`).then((r) => r.json());
    check("installed app: green launch screen, opens on Homies", m.background_color === "#052B20" && m.start_url === "/homies" && m.display === "standalone");
    const html = await fetch(base).then((r) => r.text());
    const urls = [...html.matchAll(/href="(\/startup\/[^"]+)"/g)].map((x) => x[1]);
    const ok = await Promise.all([...new Set(urls)].map((u) => fetch(base + u).then((r) => r.ok)));
    check("iPhone launch images all load", ok.length > 15 && ok.every(Boolean), ok.length);
  },
];
await Promise.all(tests.map((test) => test().catch((e) => check(e.message.split("\n")[0], false))));
await browser.close();
app.kill();
console.log(failed ? `\n${failed} failed` : "\nAll launch checks pass");
process.exit(failed ? 1 : 0);
