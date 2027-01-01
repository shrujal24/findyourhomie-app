// Drives the app like a person would. Needs a production build, because the offline
// page only works there: npm run build && npm start, then npm run test:flows
import { chromium, devices } from "playwright-core";

const base = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok) => {
  if (!ok) failed++;
  console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
};

async function open(route, options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", ...options });
  // The splash screen has its own test (launch.mjs), so it counts as already seen here.
  await context.addInitScript(() => { sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1"); });
  const page = await context.newPage();
  page.on("pageerror", (e) => check(`no page error (${e.message})`, false));
  await page.goto(base + route);
  await page.waitForTimeout(900);
  return { page, context };
}
const pause = (page, ms = 600) => page.waitForTimeout(ms);
const sheets = (page) => page.locator("dialog[open]").count();

async function deck() {
  const { page, context } = await open("/homies");
  const top = () => page.locator("div:not([inert]) > article h2").first().innerText();
  const drag = async (dx) => {
    await page.mouse.move(195, 250);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) { await page.mouse.move(195 + (dx * i) / 10, 250); await page.waitForTimeout(16); }
    await page.mouse.up();
    await pause(page, 700);
  };
  const first = await top();
  await drag(30);
  check("a small drag springs back", (await top()) === first);
  check("a drag does not open the profile", (await sheets(page)) === 0);
  await drag(200);
  const second = await top();
  check("a full drag moves to the next homie", second !== first);
  await page.getByRole("button", { name: "Undo last swipe" }).click();
  await pause(page);
  check("undo brings the card back", (await top()) === first);
  await page.getByRole("button", { name: "Pass", exact: true }).click();
  await pause(page);
  check("the Pass button works", (await top()) === second);
  await page.keyboard.press("ArrowLeft");
  await pause(page);
  const third = await top();
  check("arrow keys work", third !== second);
  await page.getByRole("link", { name: /^Chats/ }).click();
  await page.waitForURL("**/chats");
  await page.getByRole("link", { name: /^Homies/ }).click();
  await page.waitForURL("**/homies");
  await pause(page, 300);
  check("the deck keeps its place across tabs", (await top()) === third);
  await page.mouse.click(195, 250);
  await pause(page);
  check("a tap opens the profile", (await sheets(page)) === 1);
  const profile = page.locator("dialog[open]"), box = await profile.boundingBox(), who = await top();
  check("profile: fills the whole screen", box.x === 0 && box.y === 0 && box.width === 390 && box.height === 844);
  check("profile: says who it is first", (await profile.locator("h2").innerText()) === who);
  await page.goBack();
  await pause(page);
  check("profile: the phone's Back button closes it, on the same card", (await sheets(page)) === 0 && page.url().endsWith("/homies") && (await top()) === who);
  await page.mouse.click(195, 250);
  await pause(page);
  await profile.getByRole("button", { name: "Back" }).click();
  await pause(page);
  check("profile: so does the arrow", (await sheets(page)) === 0 && page.url().endsWith("/homies"));
  await page.mouse.click(195, 250);
  await pause(page);
  await profile.getByRole("button", { name: "Pass", exact: true }).click();
  await pause(page, 900);
  check("profile: Pass goes back and moves to the next card", (await sheets(page)) === 0 && (await top()) !== who);
  await page.goBack();
  await page.waitForURL("**/chats");
  check("profile: leaves nothing behind in the history", true);
  await context.close();
}

async function rooms() {
  const { page, context } = await open("/rooms");
  await page.getByRole("button", { name: /^Save Sunny/ }).click();
  await pause(page);
  check("the first save suggests installing", (await sheets(page)) === 1);
  await page.keyboard.press("Escape");
  await pause(page);
  check("Escape closes the sheet", (await sheets(page)) === 0);
  check("no list to browse", !(await page.getByRole("button", { name: "List", exact: true }).count()));
  await page.getByRole("button", { name: /^Filters/ }).click();
  await pause(page);
  await page.locator("dialog[open]").getByRole("button", { name: "Vegetarian" }).click();
  await page.locator("dialog[open] [data-count]").click();
  await pause(page);
  check("food filters keep whole units", (await page.locator("article h2", { hasText: "One bedroom" }).count()) === 1);
  check("food filters hide other homes", (await page.locator("article").count()) === 2);

  const place = page.getByLabel("City or province"), show = page.locator("dialog[open] [data-count]"), fits = async (n) => (await show.getAttribute("data-count")) === String(n);
  const cards = () => page.locator("article").count();
  await page.getByRole("button", { name: /^Filters/ }).click();
  await pause(page);
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  check("location: distance waits for a city", (await page.getByRole("radio").count()) === 0);
  await place.selectOption({ label: "All of Ontario" });
  check("location: a province counts every home in it", (await fits(5)) && (await show.textContent()).trim() === "Show rooms");
  await place.selectOption({ label: "Calgary" });
  check("location: a city with nothing says so", (await fits(0)) && (await show.textContent()).trim() === "No rooms fit yet");
  await place.selectOption({ label: "Brampton" });
  check("location: a city on its own", await fits(2));
  await page.getByRole("radio", { name: "25 km" }).check();
  check("location: a distance adds nearby cities", await fits(5));
  await page.getByRole("radio", { name: "Brampton only" }).check();
  await show.click();
  await pause(page);
  check("location: only homes there are in the deck", (await cards()) === 2 && (await page.locator("article", { hasText: "Brampton" }).count()) === 2);
  await page.getByRole("link", { name: "Homies" }).first().click();
  await page.waitForURL("**/homies");
  await page.getByRole("button", { name: /^Filters/ }).click();
  await pause(page);
  check("location: Homies shares it", (await page.locator("dialog[open] select").inputValue()) === "brampton" && (await page.locator("dialog[open]").locator("[data-count]").getAttribute("data-count")) > 0);
  await context.close();
}

/** The six quiz-answer filters, under More filters. */
async function habits() {
  const { page, context } = await open("/rooms");
  const sheet = page.locator("dialog[open]"), show = sheet.locator("[data-count]");
  const fits = async (n) => (await count()) === n || console.log("  got", await count());
  const group = (name) => sheet.getByRole("group", { name }), count = async () => Number(await show.getAttribute("data-count"));
  const start = async () => { await page.getByRole("button", { name: /^Filters/ }).filter({ visible: true }).click(); await pause(page); };
  await start();
  const lives = sheet.getByRole("group", { name: "Who lives there" });
  await lives.getByRole("checkbox", { name: "Women" }).check();
  check("gender: everyone in a home has to fit, and whole units stay", await fits(2));
  await lives.getByRole("checkbox", { name: "Women" }).uncheck();
  const more = sheet.getByRole("button", { name: /^More filters/ });
  check("habits: tucked away at first", !(await group(/works? or stud/).isVisible()));
  await more.click();
  check("habits: all six are there", (await Promise.all(["Where your housemates work or study", "Your housemates' bedtime", "How tidy your housemates are", "How often your housemates have guests or parties", "Whether your housemates smoke or drink", "How your housemates feel about pets"].map((n) => group(n).isVisible()))).every(Boolean));
  await group(/works? or stud/).getByRole("checkbox", { name: "Mostly out" }).check();
  check("habits: everyone in a home has to fit, and whole units stay", await fits(2));
  check("habits: says who hasn't answered", (await group(/works? or stud/).getByRole("status").textContent()) === "In some homes, someone hasn't answered yet");
  await group(/bedtime/).getByRole("checkbox", { name: "Late" }).check();
  check("habits: two filters work together", await fits(1));
  await group(/bedtime/).getByRole("checkbox", { name: "Late" }).uncheck();
  await show.click();
  await pause(page);
  await page.getByRole("link", { name: "Homies" }).first().click();
  await page.waitForURL("**/homies");
  await start();
  check("habits: Homies shares them, already open", (await group(/works? or stud/).getByRole("checkbox", { name: "Mostly out" }).isChecked()) && (await count()) > 0 && (await count()) < 100);
  const one = await count();
  await group(/works? or stud/).getByRole("checkbox", { name: "A mix" }).check();
  check("habits: headings are about the other person", (await group("Where your homie works or studies").isVisible()) && (await group("Your homie's bedtime").count()) === 1 && (await group("What your homie eats").count()) === 1);
  check("habits: a second answer adds people", (await count()) > one);
  check("habits: says some haven't answered", (await group(/works? or stud/).getByRole("status").textContent()) === "Some people haven't answered this yet");
  await sheet.getByRole("button", { name: "Clear", exact: true }).click();
  check("habits: Clear empties them", (await sheet.getByRole("checkbox", { checked: true }).count()) === 0 && (await fits(100)));
  await show.click();
  await pause(page);
  await page.locator("div:not([inert]) > article").getByRole("button", { name: /^See .*'s profile$/ }).filter({ visible: true }).first().click();
  await pause(page);
  check("habits: a profile shows the answers", /Mostly out|Mostly home|Day to day/.test(await sheet.innerText()));
  await context.close();
}

async function meAndRequests() {
  const { page, context } = await open("/me");
  await page.getByRole("button", { name: /^Looking status/ }).click();
  await pause(page);
  await page.getByRole("button", { name: /^Found my homie/ }).click();
  await pause(page);
  check("looking status updates", (await page.getByRole("button", { name: /^Looking status.*Found my homie/s }).count()) === 1);
  await page.goto(`${base}/chats`);
  await page.getByRole("button", { name: /^Rooms/ }).filter({ visible: true }).first().click();
  await pause(page);
  check("sample room requests show for visitors", await page.getByText("Waiting for your answer").isVisible());
  check("open requests show a countdown", (await page.getByText(/\d+h \d+m left/).count()) === 3);
  await page.getByRole("button", { name: "Accept Zain" }).click();
  await pause(page, 300);
  check("mock actions never claim success", await page.getByText("so nothing was sent").isVisible());
  await context.close();
}

async function inputs() {
  const { page, context } = await open("/styleguide");
  const code = page.getByLabel("Enter your code");
  await code.fill("12ab34567");
  check("the code field keeps six digits", (await code.inputValue()) === "123456");
  const low = page.getByRole("slider", { name: "Budget, minimum", exact: true });
  await low.focus();
  await page.keyboard.press("End");
  check("slider thumbs cannot cross", (await low.inputValue()) === "1150");
  await context.close();
}

async function offline() {
  const { page, context } = await open("/homies", { serviceWorkers: "allow" });
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await pause(page, 800);
  await context.setOffline(true);
  await page.goto(`${base}/me`).catch(() => {});
  await pause(page, 1000);
  check("the offline page shows, at the same address", (await page.getByText("You're offline").isVisible()) && page.url().endsWith("/me"));
  await context.setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await pause(page, 1200);
  check("Try again recovers", await page.getByText("Profile strength").waitFor({ timeout: 5000 }).then(() => true, () => false));
  await context.close();
}

async function welcome() {
  const { page, context } = await open("/");
  await page.getByRole("link", { name: "Sign up with email" }).click();
  await page.waitForURL("**/sign-up");
  check("Sign up with email opens sign up", await page.getByRole("heading", { name: "Find your people." }).isVisible());
  await page.goBack();
  await page.getByRole("link", { name: /Log in/ }).click();
  await page.waitForURL("**/log-in");
  check("Log in opens", await page.getByRole("heading", { name: "Welcome back." }).isVisible());
  await page.getByRole("link", { name: "Sign up" }).click();
  await page.waitForURL("**/sign-up");
  check("the switch moves between Log in and Sign up", await page.getByRole("heading", { name: "Find your people." }).isVisible());
  await context.close();
}

async function iphone() {
  const { page, context } = await open("/me", devices["iPhone 14"]);
  await page.getByRole("button", { name: "Add to home screen" }).click();
  await pause(page);
  check("iPhone sees the Add to Home Screen steps", await page.locator("dialog[open]").getByText("Scroll down to").isVisible());
  await context.close();
}

async function suggestInstall() {
  const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
  const offer = (page) => page.getByRole("dialog", { name: "Keep your homies close" });
  await Promise.all([
    (async () => {
      const { page, context } = await open("/", devices["iPhone 14"]);
      // Timed by the page itself, so a busy computer does not change the result.
      await page.evaluate(() => new MutationObserver(() => {
        if (document.querySelector("dialog[open]")) window.openedAt ??= performance.now();
      }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] }));
      await offer(page).waitFor({ timeout: 14000 });
      const openedAt = await page.evaluate(() => window.openedAt);
      console.log(`      install offer opened at ${Math.round(openedAt)} ms`);
      check("install offer: opens on an iPhone about 5 seconds in", openedAt >= 5000 && openedAt < 9000, openedAt);
      await pause(page);
      check("install offer: Safari's steps show straight away", await page.getByText("Can't see it?").isVisible());
      await page.getByRole("button", { name: "Got it" }).click();
      await pause(page);
      check("install offer: Got it closes it", (await sheets(page)) === 0);
      const next = await context.newPage();
      await next.goto(page.url());
      check("install offer: a new visit asks again", await offer(next).waitFor({ timeout: 12000 }).then(() => true));
      await pause(next);
      await next.getByRole("button", { name: "I've already added it" }).click();
      const last = await context.newPage();
      await last.goto(page.url());
      await pause(last, 9000);
      check("install offer: never again once they say it's added", (await sheets(last)) === 0);
      await context.close();
    })(),
    (async () => {
      const { page, context } = await open("/homies", phone);
      await pause(page, 13000);
      check("install offer: Android waits for the real button", (await sheets(page)) === 0);
      // Opened first, so the offer can't slip in ahead of it.
      await page.getByRole("button", { name: /^Filters/ }).first().click();
      await page.evaluate(() => {
        const e = Object.assign(new Event("beforeinstallprompt"), { prompt: async () => { window.asked = true; }, userChoice: Promise.resolve({ outcome: "accepted" }) });
        window.dispatchEvent(e);
      });
      await pause(page, 3000);
      check("install offer: waits while another sheet is open", (await sheets(page)) === 1 && !(await offer(page).isVisible()));
      await page.keyboard.press("Escape");
      await offer(page).waitFor({ timeout: 6000 });
      await pause(page);
      await page.getByRole("button", { name: "Install app" }).click();
      await pause(page);
      check("install offer: Android gets the real install button", (await page.evaluate(() => window.asked)) === true && (await sheets(page)) === 0);
      await context.close();
    })(),
    (async () => {
      const { page, context } = await open("/rooms", { ...devices["iPhone 14"], userAgent: devices["iPhone 14"].userAgent.replace(/Version\/\S+/, "CriOS/143.0.0.0") });
      await offer(page).waitFor({ timeout: 13000 });
      await pause(page);
      check("install offer: Chrome on iPhone gets its own steps", await page.locator("dialog[open]").getByText("at the end of the address bar").isVisible());
      await page.getByRole("button", { name: "Close" }).click();
      await page.reload();
      await pause(page, 13500);
      check("install offer: closing it keeps it away for this visit, even after a reload", (await sheets(page)) === 0);
      await page.evaluate(() => sessionStorage.setItem("fyh-install-asked", String(Date.now() - 31 * 60_000)));
      await page.reload();
      check("install offer: it comes back after half an hour", await offer(page).waitFor({ timeout: 14000 }).then(() => true));
      await context.close();
    })(),
    ...[["on a form", "/sign-up", phone], ["on a computer", "/homies", { viewport: { width: 1440, height: 900 } }]].map(async ([where, route, options]) => {
      const { page, context } = await open(route, options);
      await pause(page, 13500);
      check(`install offer: never ${where}`, (await sheets(page)) === 0);
      await context.close();
    }),
  ]);
}

/** Search in plain words, on both decks. */
async function searching() {
  const { page, context } = await open("/homies");
  const box = page.getByRole("searchbox", { name: "Search homies" }), card = page.locator("div:not([inert]) > article:visible").first();
  const text = async () => (await card.innerText({ timeout: 2000 }).catch(() => "")), find = async (words) => { await box.fill(words); await pause(page, 500); };
  const budget = async () => (await text()).match(/\$([\d,]+) to \$([\d,]+)/).slice(1).map((n) => Number(n.replace(",", "")));
  await box.click();
  await page.getByRole("search").getByRole("button", { name: "Vegetarian", exact: true }).click();
  await pause(page, 500);
  check("search: an idea is one tap, and puts the keyboard away", (await box.inputValue()) === "Vegetarian" && !(await box.evaluate((e) => e === document.activeElement)) && !(await page.getByText("Try", { exact: true }).count()));
  await page.getByRole("button", { name: /^See / }).filter({ visible: true }).last().click(); await pause(page);
  check("search: finds that food", /Vegetarian/.test(await page.locator("dialog[open]").innerText()));
  await page.keyboard.press("Escape"); await pause(page);
  await find("mississauga under 800");
  check("search: a place and a budget", /Mississauga|Port Credit|Erin Mills/.test(await text()) && (await budget())[0] <= 800, await text());
  await find("bramton");
  check("search: forgives a slip in a place name", /Brampton/.test(await text()));
  await find("hindu");
  check("search: never guesses at religion", await page.getByText("Nothing new for that search").isVisible());
  await page.getByRole("button", { name: "Clear search" }).last().click(); await pause(page);
  check("search: clearing brings everyone back", (await box.inputValue()) === "" && (await card.isVisible()));
  await box.pressSequentially("punj"); 
  await page.getByRole("button", { name: "Punjabi", exact: true }).click(); await pause(page, 500);
  check("search: finishes a word", (await box.inputValue()) === "Punjabi" && await card.isVisible());
  check("search: no totals", !/\d+ (homies|results|people)( |$)/.test(await page.getByRole("search").innerText()));
  await page.goto(`${base}/rooms`); await pause(page, 900);
  const rooms = page.getByRole("searchbox", { name: "Search rooms" });
  for (const [words, expected] of [["basement", /Basement/], ["whole apartment", /One bedroom/], ["furnished under 900", /\$[5-8]\d\d/]]) {
    await rooms.fill(words); await pause(page, 500);
    check(`search: rooms by "${words}"`, expected.test(await text()));
  }
  await page.setViewportSize({ width: 320, height: 568 }); await rooms.fill(""); await rooms.click(); await pause(page, 400);
  check("search: fits the smallest phone", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await context.close();
}

/** Words on the photo: the same black fade everywhere, and white stays readable on every photo. */
async function intro() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true });
  await context.addInitScript(() => sessionStorage.setItem("fyh-launched", "1"));
  const page = await context.newPage(), next = page.getByRole("button", { name: "Next" });
  await page.goto(base); await next.waitFor();
  const at = (s) => page.locator(`${s} .intro-track`).evaluate((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.e, m.f]; });
  const one = await at(".intro-people"); await pause(page, 600); const two = await at(".intro-people");
  check("intro: people scroll sideways by themselves", two[0] < one[0] && two[1] === 0);
  check("intro: sign up can't be used underneath", await page.locator("#welcome").evaluate((e) => e.inert));
  // As if the launch animation were still playing: its time doesn't count towards the five seconds.
  const homes = page.getByRole("radio", { name: "homes" });
  await page.evaluate(() => { document.documentElement.dataset.launch = ""; }); await pause(page, 5500); const during = await homes.isChecked();
  await page.evaluate(() => { delete document.documentElement.dataset.launch; }); await pause(page, 4000); const early = await homes.isChecked(); await pause(page, 1800);
  check("intro: switches to Homes only after five seconds on screen", !during && !early && await homes.isChecked(), `${during} ${early}`);
  await homes.dispatchEvent("change"); await homes.check(); await page.locator(".intro-people").waitFor({ state: "hidden" });
  const a = await at(".intro-homes"); await pause(page, 600); const b = await at(".intro-homes");
  check("intro: homes scroll upwards", b[1] < a[1] && b[0] === 0 && !(await page.locator(".intro-people").isVisible()), `${a} ${b}`);
  await pause(page, 5200);
  check("intro: a tab they chose stays", await page.getByRole("radio", { name: "homes" }).isChecked());
  check("intro: every picture opens", await page.locator("#intro img").evaluateAll((l) => l.every((i) => i.complete && i.naturalWidth > 0)));
  await page.setViewportSize({ width: 320, height: 568 }); const box = await next.boundingBox();
  check("intro: fits the smallest phone", box.y + box.height <= 568 && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), JSON.stringify(box));
  await page.setViewportSize({ width: 844, height: 390 }); await next.scrollIntoViewIfNeeded(); const flat = await next.boundingBox();
  check("intro: Next can be reached with the phone on its side", flat.y >= 0 && flat.y + flat.height <= 390, JSON.stringify(flat));
  await next.click(); await pause(page, 500);
  check("intro: Next opens the sign-in screen", !(await next.isVisible()) && await page.getByRole("link", { name: "Sign up with email" }).isVisible() && !(await page.locator("#welcome").evaluate((e) => e.inert)));
  await page.reload(); await pause(page, 500);
  check("intro: doesn't come back while the app is open", !(await next.isVisible()));
  await context.close();
}

/** The words under the top bar, the search that grows, and the floating tab bar. */
async function topRow() {
  const { page, context } = await open("/homies");
  const word = page.getByRole("list", { name: "Quick filters" }).getByRole("button", { name: "Vegetarian" }), filters = page.getByRole("button", { name: /^Filters/ }).filter({ visible: true }), title = page.getByRole("heading", { level: 1 });
  await word.click(); check("keywords: one tap switches a filter on", (await word.getAttribute("aria-pressed")) === "true" && (await filters.getAttribute("aria-label")) === "Filters, 1 active");
  await filters.click(); await pause(page); check("keywords: the sheet agrees", (await page.locator("dialog[open]").getByRole("button", { name: "Vegetarian" }).getAttribute("aria-pressed")) === "true"); await page.keyboard.press("Escape"); await pause(page);
  await word.click(); check("keywords: another tap switches it off", (await word.getAttribute("aria-pressed")) === "false" && (await filters.getAttribute("aria-label")) === "Filters");
  const box = page.getByRole("searchbox"), small = (await box.boundingBox()).width, shown = (await title.boundingBox()).width > 40;
  await box.click(); const wide = (await box.boundingBox()).width; check("search: small, and grows over the title in use", shown && wide > small + 60, `${small} ${wide}`);
  await page.goto(`${base}/stories`); await page.getByRole("link", { name: "findyourhomie home" }).filter({ visible: true }).click();
  check("the logo leads to Homies", await page.waitForURL(/\/homies$/, { timeout: 5000 }).then(() => true, () => false)); await pause(page, 600);
  const bar = await page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).boundingBox(), { width, height } = page.viewportSize();
  check("tab bar: floats clear of every edge, in the middle", bar.x >= 12 && Math.abs(bar.x * 2 + bar.width - width) < 2 && height - bar.y - bar.height >= 10, JSON.stringify(bar));
  await context.close();
}

async function onPhoto() {
  const { page, context } = await open("/homies");
  const card = page.locator("div:not([inert]) > article").first(), shades = [];
  let worst = 99, clear = true;
  const box = await card.locator("img").first().boundingBox({ timeout: 3000 }).catch(() => null), frame = await card.boundingBox();
  check("on the photo: as wide as the card, from the top", !box || (Math.abs(box.width - frame.width) < 2 && Math.abs(box.y - frame.y) < 2 && box.height <= frame.height + 1), JSON.stringify(box));
  for (let i = 0; i < 6; i++) {
    await pause(page, 500);
    shades.push(await card.locator(".photo-veil").evaluate((e) => getComputedStyle(e).backgroundImage));
    const found = await contrast(page, card);
    worst = Math.min(worst, found.worst);
    clear &&= found.clear;
    await page.getByRole("button", { name: "Pass", exact: true }).click();
    await pause(page, 600);
  }
  check("on the photo: the same black fade on every card", new Set(shades).size === 1 && shades[0].includes("rgba(0, 0, 0"), shades[0]);
  check(`on the photo: white words are easy to read (${worst.toFixed(1)}, needs 4.5)`, worst >= 4.5);
  check("on the photo: the words leave most of the photo clear", clear);
  await context.close();
}

/** Hides the words, photographs what is behind them, and measures white against it in small squares. */
async function contrast(page, card) {
  const boxes = await card.evaluate((e) => {
    const veil = e.querySelector(".photo-veil"), words = [...veil.querySelectorAll("h2, p, h3, li")].filter((w) => w.checkVisibility()).map((w) => w.getBoundingClientRect()).map(({ x, y, width, height }) => ({ x, y, width, height }));
    veil.querySelectorAll("*").forEach((w) => { w.dataset.was = w.style.cssText; w.style.cssText += ";color:transparent!important;stroke:transparent;fill:transparent"; });
    return { words, clear: words[0].y - e.getBoundingClientRect().y > e.clientHeight * 0.45 };
  });
  const shot = (await page.screenshot({ scale: "css" })).toString("base64");
  const worst = await page.evaluate(async ({ shot, words }) => {
    const img = new Image(); img.src = `data:image/png;base64,${shot}`; await img.decode();
    const pen = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d"); pen.drawImage(img, 0, 0);
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); let worst = 99;
    for (const w of words) for (let x = w.x; x + 6 < w.x + w.width; x += 6) for (let y = w.y; y + 6 < w.y + w.height; y += 6) {
      const { data } = pen.getImageData(x, y, 6, 6), c = [0, 0, 0];
      for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 3; k++) c[k] += data[i + k] / 36;
      worst = Math.min(worst, 1.05 / (0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]) + 0.05));
    }
    document.querySelectorAll("[data-was]").forEach((w) => { w.style.cssText = w.dataset.was; delete w.dataset.was; });
    return worst;
  }, { shot, words: boxes.words });
  return { worst, clear: boxes.clear };
}

async function happening() {
  const { page, context } = await open("/homies");
  const sheet = page.locator("dialog[open]");
  const ticker = page.getByRole("button", { name: /^Happening near you/ });
  const first = await ticker.innerText();
  const place = await ticker.boundingBox();
  await pause(page, 7700);
  check("news: the ticker moves on by itself", (await ticker.innerText()) !== first);
  const after = await ticker.boundingBox();
  check("news: the ticker never changes size", place.height === after.height && place.width === after.width && place.y === after.y);
  await ticker.click();
  await pause(page);
  check("news: a tap opens the feed, marked as a sample", (await sheet.count()) === 1 && (await sheet.getByText("Sample", { exact: true }).isVisible()));
  const tall = (await sheet.boundingBox()).height;
  await sheet.getByRole("radio", { name: "Teams" }).check();
  await pause(page, 300);
  check("news: Teams shows only teams, and the sheet stays put", (await sheet.getByRole("listitem").count()) === 1 && (await sheet.boundingBox()).height === tall);
  await sheet.getByRole("button", { name: /^See team/ }).click();
  await pause(page);
  check("news: See team opens the team", await page.getByRole("heading", { name: "Harman & Sagar" }).isVisible());
  await page.keyboard.press("Escape");
  await pause(page);
  check("news: closing it goes back to the feed", (await sheets(page)) === 1);
  await sheet.getByRole("radio", { name: "New rooms" }).check();
  await sheet.getByRole("button", { name: /^See room/ }).click();
  await pause(page);
  check("news: See room opens the same room", await page.getByRole("heading", { name: "Sunny room, veg kitchen" }).isVisible());
  await context.close();

  // A finger, as on a real phone: opening and closing the feed must not leave it paused, and it never runs out.
  const phone = await open("/homies", devices["iPhone 14"]);
  const news = phone.page.getByRole("button", { name: /^Happening near you/ });
  await news.tap();
  await pause(phone.page);
  await phone.page.locator("dialog[open]").getByRole("button", { name: "Close" }).tap();
  const seen = [await news.innerText()];
  for (let i = 0; i < 6; i++) { await pause(phone.page, 7600); seen.push(await news.innerText()); }
  check("news: it keeps changing after the feed was opened, round and round", seen.every((t, i) => i === 0 || t !== seen[i - 1]) && new Set(seen).size === 5);
  await phone.context.close();

  const still = await open("/homies", { reducedMotion: "reduce" });
  const line = still.page.getByRole("button", { name: /^Happening near you/ });
  const words = await line.innerText();
  await pause(still.page, 7700);
  check("news: the words still change with reduced motion", (await line.innerText()) !== words);
  await still.context.close();
}

/** On computers a panel sits next to the card, and must only add to it. */
async function beside() {
  const { page, context } = await open("/homies", { viewport: { width: 1440, height: 900 } });
  const more = await page.getByRole("complementary", { name: "More about Diya" }).innerText();
  check("beside: the panel doesn't repeat the card", more.includes("dal dhokli") && !/Etobicoke|\$750|Nursing|Where you match/.test(more), more.slice(0, 200));
  await page.goto(`${base}/rooms`);
  await pause(page, 900);
  const room = await page.getByRole("complementary", { name: "More about this room" }).innerText(), card = await page.locator("article:visible").first().boundingBox();
  check("beside: nor does the one next to a room", room.includes("Transit") && !/\$850|Bramalea, Brampton|Where you match/.test(room), room.slice(0, 200));
  check("beside: the room card uses the width", card.width > 600, card.width);
  await page.mouse.move(card.x + 300, card.y + 200); await page.mouse.down(); await page.mouse.move(card.x + 480, card.y + 205, { steps: 14 }); await pause(page, 150); await page.mouse.up();
  check("beside: a normal drag is enough to swipe the wide card", await page.getByText("This is a sample, so no request was sent.").waitFor({ timeout: 3000 }).then(() => true, () => false));
  await context.close();
}

async function rail() {
  const { page, context } = await open("/homies", { viewport: { width: 1440, height: 900 } });
  const side = page.getByRole("complementary", { name: "Around you" });
  await side.getByRole("listitem").nth(4).waitFor({ timeout: 8000 }).catch(() => {});
  check("rail: five items beside the deck, and no ticker", (await side.getByRole("listitem").count()) === 5 && !(await page.getByRole("button", { name: /^Happening near you/ }).isVisible()));
  await side.getByRole("button", { name: "Get verified" }).click();
  check("rail: Get verified says it isn't open yet", await page.getByText("ID checks aren't open yet").isVisible());
  await side.getByRole("button", { name: "Edit filters" }).click();
  await pause(page);
  const sheet = page.locator("dialog[open]");
  await sheet.getByLabel("City or province").selectOption({ label: "Brampton" });
  await sheet.locator("[data-count]").click();
  await pause(page);
  check("rail: Edit filters changes the search in words", await side.getByText(/Brampton, any budget/).isVisible());
  await side.getByRole("button", { name: "Hide for 7 days" }).click();
  check("rail: the blue tick offer can be closed", !(await side.getByRole("button", { name: "Get verified" }).isVisible()));
  await page.reload();
  await pause(page, 900);
  check("rail: and stays closed", !(await side.getByRole("button", { name: "Get verified" }).isVisible()));
  await page.evaluate(() => localStorage.setItem("fyh-verify-hidden-until", String(Date.now() - 1)));
  await page.reload();
  await pause(page, 900);
  check("rail: it comes back after 7 days", await side.getByRole("button", { name: "Get verified" }).isVisible());
  await context.close();
}

// WINDOWS=3 runs a few at a time, for a computer that is short of memory. ONLY=deck,rail runs just those.
const queue = [deck, searching, topRow, onPhoto, intro, happening, rail, beside, rooms, habits, meAndRequests, inputs, offline, iphone, suggestInstall, welcome].filter((run) => !process.env.ONLY || process.env.ONLY.split(",").includes(run.name)), one = (run) => run().catch((e) => check(`${run.name} (${e.message.split("\n")[0]})`, false));
await Promise.all(Array.from({ length: Number(process.env.WINDOWS) || queue.length }, async () => { while (queue.length) await one(queue.shift()); }));
await browser.close();
console.log(failed ? `\n${failed} failed` : "\nAll flows pass");
process.exit(failed ? 1 : 0);
