// Screenshots and layout checks at every reference width, in the installed Chrome.
// Start the app first, then: npm run screens -- /homies /rooms
// Options: --out <folder>  (default: .screens, which git ignores)   BASE=<url>
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const out = outAt >= 0 ? args.splice(outAt, 2)[1] : ".screens";
const routes = args.length ? args : ["/", "/sign-up", "/log-in", "/forgot-password", "/verify-email", "/create-password", "/reset-password", "/onboarding", "/terms", "/privacy", "/homies", "/rooms", "/chats", "/likes", "/stories", "/me", "/styleguide", "/offline", "/no-such-page"];
const base = process.env.BASE ?? "http://localhost:3000";
const SIZES = [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [900, 800], [1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const problems = [];

// Four windows at a time, since all eleven can use up a computer's memory. WINDOWS=2 when it is busy.
const waiting = [...SIZES];
await Promise.all(
  Array.from({ length: Number(process.env.WINDOWS ?? 4) }, async () => { for (let next; (next = waiting.shift()); ) await look(next); }),
);
async function look([width, height]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, isMobile: width < 768, serviceWorkers: "block" });
    // The splash screen has its own test (launch.mjs), so it counts as already seen here.
    await context.addInitScript(() => { sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1"); });
    const page = await context.newPage();
    page.on("pageerror", (e) => problems.push(`${width} ${page.url()} error: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("404")) problems.push(`${width} ${page.url()} console: ${m.text().slice(0, 200)}`);
    });
    for (const route of routes) {
      await page.goto(base + route);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      // Give images on screen up to 8 seconds, then report any that never appear.
      // Hidden ones never load, so they don't count. Waiting on them for long also made Chrome 160 crash here.
      for (let i = 0; i < 40 && !(await page.evaluate(() => [...document.images].every((i) => i.complete || !i.checkVisibility() || i.getBoundingClientRect().top > innerHeight))); i++) await page.waitForTimeout(200);
      const found = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const issues = [];
        if (document.documentElement.scrollWidth > limit) issues.push(`scrolls sideways (${document.documentElement.scrollWidth} > ${limit})`);
        for (const el of document.querySelectorAll("button, a, [role=button]")) {
          const r = el.getBoundingClientRect();
          if (!r.width || el.closest("[inert]")) continue;
          // Some controls grow their touch area with an ::after element.
          const grow = getComputedStyle(el, "::after");
          const grows = grow.content !== "none" && grow.position === "absolute";
          const extra = grows ? -2 * parseFloat(grow.top || "0") : 0;
          const extraWidth = grows ? -2 * parseFloat(grow.left || "0") : 0;
          if (Math.round(r.height + extra) < 44 || Math.round(r.width + extraWidth) < 44) issues.push(`small target: "${(el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height + extra)}`);
        }
        for (const img of document.images) {
          const r = img.getBoundingClientRect();
          if (!img.checkVisibility() || img.closest("[inert]") || r.top > innerHeight) continue;
          if (!r.width || !r.height || !img.naturalWidth) issues.push(`image not showing: "${img.alt || img.currentSrc.slice(-40)}"`);
        }
        return issues;
      });
      for (const issue of new Set(found)) problems.push(`${width} ${route} ${issue}`);
      await page.screenshot({ path: `${out}/${route.slice(1).replaceAll("/", "-") || "home"}-${width}.png` });
    }
    await context.close();
}

await browser.close();
console.log(problems.length ? problems.join("\n") : `No layout problems. Screenshots are in ${out}/`);
process.exit(problems.length ? 1 : 0);
