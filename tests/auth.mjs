// Tests the account logic in a real browser, against a stand-in for Supabase (auth-server.mjs).
// Needs a production build first: npm run build && npm run test:auth
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { CODE, idOf, startAuthServer } from "./auth-server.mjs";

const PASSWORD = "chai-and-samosa";
const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : ` (${detail})`}`);
};

// Each group has its own app and its own Supabase, so they can run side by side.
let nextPort = 3210;
async function world(env = {}) {
  const port = nextPort++;
  const supabase = await startAuthServer(port + 100);
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, SUPABASE_URL: `http://localhost:${port + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "sb_secret_test", GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "", ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  app.stdout.on("data", (d) => (output += d));
  app.stderr.on("data", (d) => (output += d));
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  // The splash screen has its own test (launch.mjs), so it counts as already seen here.
  await context.addInitScript(() => { sessionStorage.setItem("fyh-launched", "1"); sessionStorage.setItem("fyh-intro", "1"); });
  const page = await context.newPage();
  page.on("pageerror", (e) => check(`no page error (${e.message})`, false));
  // Everything the browser receives, to prove the secret key is never in it.
  const received = [];
  page.on("response", (response) => received.push(Promise.all([response.allHeaders(), response.text().catch(() => "")]).then(([head, body]) => JSON.stringify(head) + body, () => "")));

  // Opens a screen and waits until React has taken over, so nothing is typed or tapped too early.
  const open = async (path) => {
    await page.goto(base + path);
    await page.waitForFunction(() => { const el = document.querySelector("main form, main a"); return el && Object.keys(el).some((k) => k.startsWith("__react")); });
    await page.waitForTimeout(300);
  };
  const fill = async (values) => { for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value); };
  const tap = (name) => page.getByRole("button", { name, exact: true }).click();
  const send = async (button, values = {}) => { await fill(values); await tap(button); };
  const says = (text) => page.getByText(text).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  const lands = (path) => page.waitForURL(base + path, { timeout: 6000 }).then(() => true, () => false);
  const signedIn = async () => (await context.cookies()).some((c) => /^sb-.*-auth-token(\.\d+)?$/.test(c.name) && c.value);
  // Someone who has been here before: they have answered the first onboarding question.
  const answered = (email) => supabase.profiles.set(idOf(email), { intents: ["need"], name: "Asha", born: "2000-01-01", areas: ["brampton"] });
  const addUser = (email, confirmed = true, password = PASSWORD) => { supabase.users.set(email, { password, confirmed }); if (confirmed) answered(email); };
  const count = (path) => supabase.log.filter((l) => l.path === path).length;
  const close = async () => {
    const all = (await Promise.all(received)).join("\n") + JSON.stringify(await context.cookies()) + output;
    check(`secrets: the secret key never reaches the browser or the log (${received.length} responses)`, received.length > 0 && !all.includes("sb_secret_"));
    await context.close(); app.kill(); supabase.close();
  };
  return { base, supabase, context, page, open, fill, tap, send, says, lands, signedIn, addUser, answered, count, close, output: () => output };
}

const EMAIL = "Email", CODE_LABEL = "Six-digit code";

async function signingUp() {
  const w = await world();
  await w.open("/sign-up");
  await w.send("Continue", { [EMAIL]: "nope" });
  check("sign up: a bad email is explained", await w.says("Enter a valid email"));
  check("sign up: typed text is kept after an error", (await w.page.getByLabel(EMAIL).inputValue()) === "nope");
  check("sign up: the cursor goes to the field to fix", await w.page.getByLabel(EMAIL).evaluate((el) => el === document.activeElement));
  check("sign up: nothing reached Supabase yet", !w.count("/signup"));
  check("sign up: doesn't ask for a password yet", !(await w.page.locator("input[type=password]").count()));
  await w.send("Continue", { [EMAIL]: " New@Example.com " });
  check("sign up: goes on to the code", await w.lands("/verify-email"));
  check("sign up: not signed in before the code", !(await w.signedIn()));
  check("sign up: the email is cleaned up", w.supabase.users.has("new@example.com") && (await w.says("new@example.com")));
  await w.page.getByRole("link", { name: "Change email" }).click();
  await w.lands("/sign-up");
  check("sign up: going back finds the email and a working button", (await w.page.getByLabel(EMAIL).inputValue()).includes("New@Example.com") && !(await w.page.locator("[aria-busy=true]:visible").count()));
  await w.tap("Continue");
  await w.lands("/verify-email");

  await w.send("Verify code", { [CODE_LABEL]: "12" });
  check("code: too few digits is explained", await w.says("Enter all 6 digits"));
  await w.send("Verify code", { [CODE_LABEL]: "999999" });
  check("code: a wrong code is explained", await w.says("wrong or has expired"));
  await w.page.getByLabel(CODE_LABEL).press("7");
  check("code: typing after a wrong code starts again", (await w.page.getByLabel(CODE_LABEL).inputValue()) === "7");
  check("code: can't be sent again straight away", await w.page.getByRole("button", { name: /Send a new code in/ }).isDisabled());
  await w.fill({ [CODE_LABEL]: `${CODE.slice(0, 3)} ${CODE.slice(3)}` });
  await w.tap("Verify code");
  check("code: the right one, pasted with a space, leads to a password", await w.lands("/create-password"));
  check("unfinished: the code alone doesn't sign anyone in", !(await w.signedIn()));
  await w.page.goto(`${w.base}/sign-up`);
  check("unfinished: the app doesn't treat them as signed in", w.page.url() === `${w.base}/sign-up`);
  const waiting = (await w.context.cookies()).filter((c) => c.name.startsWith("fyh-pending") && c.value);
  check("unfinished: held for 15 minutes at most, hidden from page scripts", waiting.length > 0 && waiting.every((c) => c.httpOnly && c.expires - Date.now() / 1000 <= 900));

  await w.open("/create-password");
  check("password: still there after leaving the page", await w.says("Make it yours"));
  await w.send("Create account", { Password: "short" });
  check("password: a short one is explained", (await w.page.getByLabel("Password", { exact: true }).getAttribute("aria-invalid")) === "true" || (await w.says("Use at least 8 characters")));
  await w.tap("Show password");
  check("password: can be shown", (await w.page.getByLabel("Password", { exact: true }).getAttribute("type")) === "text");
  await w.send("Create account", { Password: PASSWORD });
  check("password: signs in and goes to onboarding", (await w.lands("/onboarding")) && (await w.signedIn()));
  check("password: it's the one they chose", w.supabase.users.get("new@example.com").password === PASSWORD);
  check("password: the step can't be used twice", !(await w.context.cookies()).some((c) => c.name.startsWith("fyh-pending") && c.value));
  await w.context.clearCookies();
  await w.open("/create-password");
  check("password: no code, no password step", await w.page.getByRole("link", { name: "Get a new code" }).isVisible());

  await w.open("/sign-up");
  const before = w.supabase.users.size;
  await w.send("Continue", { [EMAIL]: "new@example.com" });
  check("sign up: an existing email gets the same answer", (await w.lands("/verify-email")) && w.supabase.users.size === before);
  check("sign up: and its password is untouched", w.supabase.users.get("new@example.com").password === PASSWORD);
  await w.close();
}

async function strangerFirst() {
  const w = await world();
  // A stranger got in first with this email, and knows the password Supabase has.
  w.addUser("mine@example.com", false, "strangers-password");
  await w.open("/sign-up");
  await w.send("Continue", { [EMAIL]: "mine@example.com" });
  await w.lands("/verify-email");
  await w.send("Verify code", { [CODE_LABEL]: CODE });
  await w.lands("/create-password");
  await w.send("Create account", { Password: PASSWORD });
  await w.lands("/onboarding");
  check("stranger: other devices are signed out", w.supabase.log.some((l) => l.path === "/logout" && l.scope === "others"));
  await w.context.clearCookies();
  await w.open("/log-in");
  await w.send("Log in", { [EMAIL]: "mine@example.com", Password: "strangers-password" });
  check("stranger: their password doesn't work once the owner has verified", (await w.says("don't match")) && !(await w.signedIn()));
  await w.send("Log in", { [EMAIL]: "mine@example.com", Password: PASSWORD });
  check("stranger: the owner's does, and picks up onboarding where they left it", await w.lands("/onboarding"));
  await w.close();
}

async function loggingIn() {
  const w = await world();
  w.addUser("a@example.com");
  w.addUser("later@example.com", false);
  await w.open("/log-in");
  await w.send("Log in", { [EMAIL]: "a@example.com" });
  check("log in: a missing password is explained", await w.says("Enter your password."));
  await w.send("Log in", { [EMAIL]: "a@example.com", Password: "wrong-password" });
  check("log in: a wrong password is explained", await w.says("don't match"));
  await w.fill({ [EMAIL]: "nobody@example.com" });
  check("log in: the message clears once they start fixing it", !(await w.page.getByText("don't match").count()));
  await w.send("Log in", { Password: PASSWORD });
  check("log in: an unknown email gets the same message", await w.says("don't match"));
  w.supabase.control.fail = [429, "over_request_rate_limit"];
  await w.tap("Log in");
  check("log in: too many tries is explained", await w.says("Too many tries"));
  w.supabase.control.fail = [500, "unexpected_failure"];
  await w.tap("Log in");
  check("log in: a Supabase fault is explained", await w.says("on our side"));
  w.supabase.control.fail = null;
  await w.context.setOffline(true);
  await w.tap("Log in");
  check("log in: no connection is explained", await w.says("You're offline"));
  await w.context.setOffline(false);
  await w.send("Log in", { [EMAIL]: "later@example.com", Password: PASSWORD });
  check("log in: an unverified email goes to the code", (await w.lands("/verify-email")) && !(await w.signedIn()));
  check("log in: and is sent a fresh one", w.count("/resend") > 0);

  await w.open("/log-in");
  w.supabase.control.delay = 700;
  const before = w.count("/token");
  await w.fill({ [EMAIL]: "a@example.com", Password: PASSWORD });
  await w.page.getByRole("form", { name: "Log in" }).evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
  check("log in: the button shows loading", await w.page.locator("form [aria-busy=true]").waitFor({ timeout: 500 }).then(() => true, () => false));
  await w.page.getByRole("button", { name: "Continue with Google" }).evaluate((b) => b.click());
  check("log in: works", (await w.lands("/homies")) && (await w.signedIn()));
  w.supabase.control.delay = 0;
  check("log in: a double tap sends one request, and Google waits its turn", w.count("/token") === before + 1 && !w.count("/authorize"));

  const cookie = (await w.context.cookies()).find((c) => /^sb-.*-auth-token(\.0)?$/.test(c.name));
  check("session: page scripts can't read it", cookie.httpOnly && !(await w.page.evaluate(() => document.cookie)).includes("sb-"));
  check("session: lasts more than a year", cookie.expires - Date.now() / 1000 > 365 * 86400);
  for (const path of ["/", "/sign-up", "/reset-password"]) await w.page.goto(w.base + path);
  check("session: signed-in people skip Welcome and the account screens", w.page.url() === `${w.base}/homies`);
  await w.page.goto(`${w.base}/me`);
  await w.page.getByRole("button", { name: "Log out" }).waitFor();
  await w.page.waitForTimeout(500);
  await w.tap("Log out");
  check("log out: back to Welcome, session gone", (await w.lands("/")) && !(await w.signedIn()));
  check("server: no errors in the log", !/blocking-prerender|⨯|Error:/.test(w.output()), w.output().match(/.*(blocking-prerender|⨯|Error:).*/)?.[0]);
  check("privacy: no email or password in the server log", !/example\.com|chai-and|wrong-password/.test(w.output()));
  check("limits: Supabase is told the visitor's address", w.supabase.log.some((l) => l.path === "/token" && l.ip && l.key === "sb_secret_test"));
  await w.close();
}

async function resetting() {
  const w = await world();
  w.addUser("a@example.com");
  await w.open("/reset-password");
  check("reset: no new password without a code", !(await w.page.locator("input[type=password]").count()) && (await w.page.getByRole("link", { name: "Get a new code" }).isVisible()));
  await w.open("/forgot-password");
  await w.send("Send code", { [EMAIL]: "nobody@example.com" });
  const unknown = await w.lands("/reset-password");
  await w.page.getByRole("link", { name: "Change email" }).click();
  await w.lands("/forgot-password");
  await w.send("Send code", { [EMAIL]: "a@example.com" });
  check("reset: the same answer for known and unknown emails", unknown && (await w.lands("/reset-password")) && (await w.says("If there's an account")));
  check("reset: one step at a time", !(await w.page.locator("input[type=password]:visible").count()));
  await w.send("Verify code", { [CODE_LABEL]: "000000" });
  check("reset: a wrong code is explained", await w.says("wrong or has expired"));
  await w.send("Verify code", { [CODE_LABEL]: CODE });
  check("reset: the right code leads to the new password", await w.says("Choose a new password"));
  check("reset: the code alone doesn't sign anyone in", !(await w.signedIn()));
  await w.open("/reset-password");
  check("reset: refreshing keeps the step", await w.says("Choose a new password"));
  await w.send("Save password", { "New password": PASSWORD });
  check("reset: the old password is refused", await w.says("current password"));
  await w.send("Save password", { "New password": "a-brand-new-one" });
  check("reset: changes the password and signs in", (await w.lands("/homies")) && (await w.signedIn()) && w.supabase.users.get("a@example.com").password === "a-brand-new-one");
  check("reset: signs out other devices", w.supabase.log.some((l) => l.path === "/logout" && l.scope === "others"));
  check("reset: a code works for one change only", !(await w.context.cookies()).some((c) => c.name.startsWith("fyh-pending") && c.value));

  // Being signed in must not be enough to change a password.
  await w.context.clearCookies();
  await w.open("/forgot-password");
  await w.send("Send code", { [EMAIL]: "a@example.com" });
  await w.lands("/reset-password");
  await w.send("Verify code", { [CODE_LABEL]: CODE });
  await w.says("Choose a new password");
  await w.context.clearCookies({ name: /^fyh-pending/ });
  await w.send("Save password", { "New password": "one-more-password" });
  check("reset: without an accepted code the server refuses", (await w.says("start again")) && w.supabase.users.get("a@example.com").password === "a-brand-new-one");
  check("reset: and offers a new code", await w.page.getByRole("link", { name: "Get a new code" }).isVisible());
  await w.close();
}

async function resending() {
  const w = await world();
  // Runs the page's clock forward instead of waiting a real minute.
  await w.page.clock.install();
  for (const [from, button, path, api] of [["/sign-up", "Continue", "/verify-email", "/resend"], ["/forgot-password", "Send code", "/reset-password", "/recover"]]) {
    await w.page.goto(w.base + from);
    await w.page.clock.runFor(1500);
    await w.send(button, { [EMAIL]: "a@example.com" });
    await w.lands(path);
    await w.page.getByRole("button", { name: /Send a new code in/ }).waitFor();
    await w.page.clock.runFor(61_000);
    const before = w.count(api);
    w.supabase.control.fail = [429, "over_email_send_rate_limit", "For security purposes, you can only request this after 42 seconds."];
    await w.tap("Send a new code");
    check(`resend ${path}: asking twice in a minute doesn't reveal the account`, await w.says("Request received"));
    w.supabase.control.fail = null;
    check(`resend ${path}: the timer starts again`, (await w.page.getByRole("button", { name: /Send a new code in/ }).count()) === 1);
    await w.page.clock.runFor(61_000);
    await w.tap("Send a new code");
    await w.page.waitForTimeout(500);
    check(`resend ${path}: sends another code`, w.count(api) === before + 2);
  }
  await w.close();
}

async function google() {
  const w = await world();
  w.supabase.control.google = "error=access_denied";
  await w.open("/log-in");
  await w.tap("Continue with Google");
  check("google: cancelling returns to Log in", (await w.lands("/log-in?problem=google_cancelled")) && (await w.says("was cancelled")));
  await w.open("/sign-up");
  await w.tap("Continue with Google");
  check("google: or to Sign up, if they started there", (await w.lands("/sign-up?problem=google_cancelled")) && (await w.says("was cancelled")));
  await w.page.goto(w.base + "/");
  await w.tap("Continue with Google");
  check("google: works from the first screen too, and explains itself on Sign up", (await w.lands("/sign-up?problem=google_cancelled")) && (await w.says("was cancelled")));
  w.supabase.control.google = "code=bad";
  await w.open("/log-in");
  await w.tap("Continue with Google");
  check("google: a failure returns to Log in", (await w.lands("/log-in?problem=google_failed")) && !(await w.signedIn()));
  w.supabase.control.google = "code=good";
  await w.open("/log-in");
  await w.tap("Continue with Google");
  check("google: a new account starts with onboarding", (await w.lands("/onboarding")) && (await w.signedIn()));
  await w.context.clearCookies();
  w.answered("google@example.com");
  await w.open("/log-in");
  await w.tap("Continue with Google");
  check("google: a returning one goes straight in", (await w.lands("/homies")) && (await w.signedIn()));
  await w.context.clearCookies();
  await w.page.goto(`${w.base}/auth/callback?code=good`);
  check("google: a callback nobody started is refused", w.page.url().includes("google_failed") && !(await w.signedIn()));
  await w.close();
}

/** With our own Google keys: people go to Google and come back to our address, never Supabase's. */
async function googleDirect() {
  const w = await world({ GOOGLE_CLIENT_ID: "client-id", GOOGLE_CLIENT_SECRET: "sb_secret_google", NODE_OPTIONS: `--import ${new URL("google-stub.mjs", import.meta.url)}` });
  let answer = {}, back;
  await w.context.route("https://accounts.google.com/**", (route) => {
    const asked = new URL(route.request().url()).searchParams;
    w.supabase.control.asked = asked;
    back = `${asked.get("redirect_uri")}?${new URLSearchParams({ state: asked.get("state"), ...answer })}`;
    return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(back)})</script>` });
  });
  const attempt = async (from, reply) => { answer = reply; await w.open(from); await w.tap("Continue with Google"); };
  const refused = async () => (await w.lands("/log-in?problem=google_failed")) && !(await w.signedIn());

  await attempt("/sign-up", { error: "access_denied" });
  check("google direct: cancelling returns to where they started", (await w.lands("/sign-up?problem=google_cancelled")) && (await w.says("was cancelled")));
  const asked = w.supabase.control.asked;
  check("google direct: comes back to our own address", asked.get("redirect_uri") === `${w.base}/auth/callback/google` && !w.count("/authorize"));
  check("google direct: asks only for name and email", asked.get("scope") === "openid email profile");
  await attempt("/log-in", { code: "bad" });
  check("google direct: a bad code is refused", await refused());
  await attempt("/log-in", { code: "good", state: "made-up" });
  check("google direct: a reply that doesn't match is refused", await refused());
  await attempt("/log-in", { code: "good" });
  check("google direct: a new account starts with onboarding", (await w.lands("/onboarding")) && (await w.signedIn()) && (await w.says("What brings you here?")));
  await w.page.goto(`${w.base}/onboarding/about`);
  const first = w.page.getByLabel("First name", { exact: true });
  await first.waitFor();
  check("google direct: the first name is filled in, and can be changed", (await first.inputValue()) === "Priya" && (await w.says("From your Google account")) && (await first.isEditable()));
  await w.context.clearCookies({ name: /^sb-/ });
  w.supabase.control.dataFail = true;
  await attempt("/log-in", { code: "good" });
  check("google direct: still gets in when answers can't be read", (await w.lands("/homies")) && (await w.signedIn()));
  w.supabase.control.dataFail = false;
  await w.context.clearCookies({ name: /^sb-/ });
  w.answered("google@example.com");
  await attempt("/sign-up", { code: "good" });
  check("google direct: a returning account goes straight in, even from Sign up", (await w.lands("/homies")) && (await w.signedIn()));
  const session = (await w.context.cookies()).filter((c) => c.name.startsWith("sb-"));
  check("google direct: page scripts can't read the session", session.length > 0 && session.every((c) => c.httpOnly));
  const used = back;
  await w.context.clearCookies({ name: /^sb-/ });
  await w.page.goto(used);
  check("google direct: the same reply can't be used twice", w.page.url().includes("google_failed") && !(await w.signedIn()));
  await w.close();
}

async function stayingIn() {
  const w = await world();
  w.addUser("a@example.com");
  w.supabase.control.tokenLife = 5; // Already due for renewal.
  await w.open("/log-in");
  await w.send("Log in", { [EMAIL]: "a@example.com", Password: PASSWORD });
  await w.lands("/homies");
  await w.page.waitForLoadState("networkidle");
  w.supabase.control.tokenLife = 3600;
  w.supabase.refreshed.length = 0;
  // Either the page or one of the tabs loading in the background renews the session, so look at every response.
  const renewals = [];
  w.page.on("response", (response) => renewals.push(response.allHeaders().then((h) => (/(^|\n)sb-[^=]*=[^;]/.test(h["set-cookie"] ?? "") ? (h["cache-control"] ?? "none") : null), () => null)));
  await w.page.goto(`${w.base}/rooms`);
  await w.page.reload();
  check("staying in: an old session is renewed on the next page", w.supabase.refreshed.length > 0 && (await w.signedIn()));
  const caching = (await Promise.all(renewals)).filter(Boolean);
  check("staying in: a renewed session is never cached for others", caching.length > 0 && caching.every((c) => c.includes("no-store")), caching.join(" | ") || "no renewal seen");
  w.supabase.refreshed.length = 0;
  await w.page.goto(`${w.base}/chats`);
  check("staying in: a fresh session is left alone", w.supabase.refreshed.length === 0 && (await w.signedIn()));
  w.supabase.control.fail = [500, "unexpected_failure"];
  await w.page.goto(`${w.base}/rooms`);
  check("staying in: a Supabase outage doesn't break pages or sign out", (await w.page.locator("h1, h2").first().isVisible()) && (await w.signedIn()));
  await w.close();
}

async function notConnected() {
  const w = await world({ SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "", PUSH_PRIVATE_KEY: "", SUPABASE_SECRET_KEY: "", VERCEL_ENV: "production", ACCOUNT_PREVIEW: "" });
  await w.page.goto(`${w.base}/account-preview`);
  check("production: the approval preview doesn't exist", !(await w.page.getByText("Sample only").count()));
  await w.page.goto(`${w.base}/`);
  check("not connected: Welcome still opens", await w.page.getByRole("link", { name: "Sign up with email" }).isVisible());
  await w.open("/sign-up");
  await w.send("Continue", { [EMAIL]: "a@example.com" });
  check("not connected: sign up says accounts aren't open", await w.says("Accounts aren't open yet"));
  await w.page.goto(`${w.base}/homies`);
  check("not connected: the app still opens", w.page.url().endsWith("/homies"));
  await w.close();
}

await Promise.all([signingUp, strangerFirst, loggingIn, resetting, resending, google, googleDirect, stayingIn, notConnected].map((run) => run().catch((e) => check(`${run.name} (${e.message.split("\n")[0]})`, false))));
await browser.close();
console.log(failed ? `\n${failed} failed` : "\nAll account checks pass");
process.exit(failed ? 1 : 0);
