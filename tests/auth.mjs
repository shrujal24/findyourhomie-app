// Tests the account logic in a real browser, against a stand-in for Supabase (auth-server.mjs).
// Needs a production build first: npm run build && npm run test:auth
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { CODE, startAuthServer } from "./auth-server.mjs";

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
    env: { ...process.env, AUTH_BENCH: "1", SUPABASE_URL: `http://localhost:${port + 100}`, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", SUPABASE_SECRET_KEY: "sb_secret_test", ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  app.stdout.on("data", (d) => (output += d));
  app.stderr.on("data", (d) => (output += d));
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 100 && !(await fetch(`${base}/offline`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await context.newPage();
  page.on("pageerror", (e) => check(`no page error (${e.message})`, false));

  const bench = async () => { await page.goto(`${base}/auth-bench`); await page.getByRole("form", { name: "Sign up" }).waitFor(); await page.waitForTimeout(400); };
  const form = (name) => page.getByRole("form", { name, exact: true });
  const send = async (name, values = {}) => {
    for (const [label, value] of Object.entries(values)) await form(name).getByLabel(label, { exact: true }).fill(value);
    await form(name).getByRole("button").click();
  };
  const says = (name, text) => form(name).getByText(text).waitFor({ timeout: 5000 }).then(() => true, () => false);
  const lands = (path) => page.waitForURL(base + path, { timeout: 6000 }).then(() => true, () => false);
  const signedIn = async () => (await context.cookies()).some((c) => /^sb-.*-auth-token(\.\d+)?$/.test(c.name) && c.value);
  const addUser = (email, confirmed = true) => supabase.users.set(email, { password: PASSWORD, confirmed });
  const close = async () => { await context.close(); app.kill(); supabase.close(); };
  return { base, supabase, context, page, bench, form, send, says, lands, signedIn, addUser, close, output: () => output };
}

async function signingUp() {
  const w = await world();
  await w.bench();
  await w.send("Sign up", { email: "nope", password: PASSWORD });
  check("sign up: a bad email is explained", await w.says("Sign up", "Enter a valid email"));
  check("sign up: typed text is kept after an error", (await w.form("Sign up").getByLabel("email").inputValue()) === "nope" && (await w.form("Sign up").getByLabel("password").inputValue()) === PASSWORD);
  await w.send("Sign up", { email: "new@example.com", password: "short" });
  check("sign up: a short password is explained", await w.says("Sign up", "Use at least 8 characters"));
  check("sign up: nothing reached Supabase yet", !w.supabase.log.some((l) => l.path === "/signup"));
  await w.send("Sign up", { email: " New@Example.com ", password: PASSWORD });
  check("sign up: goes on to the code", await w.lands("/verify-email"));
  check("sign up: not signed in before the code", !(await w.signedIn()));
  check("sign up: the email is cleaned up", w.supabase.users.has("new@example.com"));
  await w.bench();
  await w.send("Verify email", { code: "12" });
  check("code: too few digits is explained", await w.says("Verify email", "Enter all 6 digits"));
  await w.send("Verify email", { code: "999999" });
  check("code: a wrong code is explained", await w.says("Verify email", "wrong or has expired"));
  await w.send("Resend email code");
  check("code: can be sent again", await w.says("Resend email code", "Done"));
  await w.send("Verify email", { code: `${CODE.slice(0, 3)} ${CODE.slice(3)}` });
  check("code: the right one, pasted with a space, signs in", (await w.lands("/homies")) && (await w.signedIn()));
  await w.bench();
  await w.send("Sign up", { email: "new@example.com", password: PASSWORD });
  check("sign up: an existing email gets the same answer", await w.lands("/verify-email"));
  await w.close();
}

async function loggingIn() {
  const w = await world();
  w.addUser("a@example.com");
  w.addUser("later@example.com", false);
  await w.bench();
  await w.send("Log in", { email: "a@example.com", password: "wrong-password" });
  check("log in: a wrong password is explained", await w.says("Log in", "don't match"));
  await w.send("Log in", { email: "nobody@example.com", password: PASSWORD });
  check("log in: an unknown email gets the same message", await w.says("Log in", "don't match"));
  w.supabase.control.fail = [429, "over_request_rate_limit"];
  await w.send("Log in");
  check("log in: too many tries is explained", await w.says("Log in", "Too many tries"));
  w.supabase.control.fail = [500, "unexpected_failure"];
  await w.send("Log in");
  check("log in: a Supabase fault is explained", await w.says("Log in", "on our side"));
  w.supabase.control.fail = null;
  await w.context.setOffline(true);
  await w.send("Log in");
  check("log in: no connection is explained", await w.says("Log in", "You're offline"));
  await w.context.setOffline(false);
  await w.send("Log in", { email: "later@example.com", password: PASSWORD });
  check("log in: an unverified email goes to the code", (await w.lands("/verify-email")) && !(await w.signedIn()));
  check("log in: and is sent a fresh one", w.supabase.log.some((l) => l.path === "/resend"));

  await w.bench();
  w.supabase.control.delay = 700;
  const before = w.supabase.log.filter((l) => l.path === "/token").length;
  await w.form("Log in").getByLabel("email").fill("a@example.com");
  await w.form("Log in").getByLabel("password").fill(PASSWORD);
  await w.form("Log in").evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
  check("log in: the button shows loading", await w.form("Log in").locator("[aria-busy=true]").waitFor({ timeout: 500 }).then(() => true, () => false));
  check("log in: works", (await w.lands("/homies")) && (await w.signedIn()));
  w.supabase.control.delay = 0;
  check("log in: a double tap sends one request", w.supabase.log.filter((l) => l.path === "/token").length === before + 1);

  const cookie = (await w.context.cookies()).find((c) => /^sb-.*-auth-token(\.0)?$/.test(c.name));
  check("session: page scripts can't read it", cookie.httpOnly && !(await w.page.evaluate(() => document.cookie)).includes("sb-"));
  check("session: lasts more than a year", cookie.expires - Date.now() / 1000 > 365 * 86400);
  await w.page.goto(`${w.base}/`);
  check("session: signed-in people skip Welcome", w.page.url() === `${w.base}/homies`);
  await w.bench();
  await w.send("Log out");
  check("log out: back to Welcome, session gone", (await w.lands("/")) && !(await w.signedIn()));
  check("privacy: no email or password in the server log", !/example\.com|chai-and|wrong-password/.test(w.output()));
  check("limits: Supabase is told the visitor's address", w.supabase.log.some((l) => l.path === "/token" && l.ip && l.key === "sb_secret_test"));
  await w.close();
}

async function resetting() {
  const w = await world();
  w.addUser("a@example.com");
  await w.bench();
  await w.send("Set new password", { password: "a-brand-new-one" });
  check("reset: no new password without a code", await w.says("Set new password", "start again"));
  await w.send("Forgot password", { email: "nobody@example.com" });
  const unknown = await w.lands("/reset-password");
  await w.bench();
  await w.send("Forgot password", { email: "a@example.com" });
  check("reset: the same answer for known and unknown emails", unknown && (await w.lands("/reset-password")));
  await w.bench();
  w.supabase.control.fail = [429, "over_email_send_rate_limit", "For security purposes, you can only request this after 42 seconds."];
  await w.send("Resend reset code");
  check("reset: asking twice in a minute doesn't reveal the account", await w.says("Resend reset code", "Done"));
  w.supabase.control.fail = null;
  await w.send("Check reset code", { code: "000000" });
  check("reset: a wrong code is explained", await w.says("Check reset code", "wrong or has expired"));
  await w.send("Check reset code", { code: CODE });
  check("reset: the right code is accepted", await w.says("Check reset code", "Done"));
  await w.send("Set new password", { password: PASSWORD });
  check("reset: the old password is refused", await w.says("Set new password", "current password"));
  await w.send("Set new password", { password: "a-brand-new-one" });
  check("reset: changes the password and signs in", (await w.lands("/homies")) && w.supabase.users.get("a@example.com").password === "a-brand-new-one");
  check("reset: signs out other devices", w.supabase.log.some((l) => l.path === "/logout" && l.scope === "others"));
  await w.bench();
  await w.send("Set new password", { password: "one-more-password" });
  check("reset: a code works for one change only", await w.says("Set new password", "start again"));
  await w.close();
}

async function google() {
  const w = await world();
  w.supabase.control.google = "error=access_denied";
  await w.bench();
  await w.send("Continue with Google");
  check("google: cancelling returns to Log in", await w.lands("/log-in?problem=google_cancelled"));
  w.supabase.control.google = "code=bad";
  await w.bench();
  await w.send("Continue with Google");
  check("google: a failure returns to Log in", (await w.lands("/log-in?problem=google_failed")) && !(await w.signedIn()));
  w.supabase.control.google = "code=good";
  await w.bench();
  await w.send("Continue with Google");
  check("google: signs in", (await w.lands("/homies")) && (await w.signedIn()));
  await w.context.clearCookies();
  await w.page.goto(`${w.base}/auth/callback?code=good`);
  check("google: a callback nobody started is refused", w.page.url().includes("google_failed") && !(await w.signedIn()));
  await w.close();
}

async function stayingIn() {
  const w = await world();
  w.addUser("a@example.com");
  w.supabase.control.tokenLife = 5; // Already due for renewal.
  await w.bench();
  await w.send("Log in", { email: "a@example.com", password: PASSWORD });
  await w.lands("/homies");
  w.supabase.control.tokenLife = 3600;
  w.supabase.refreshed.length = 0;
  const response = await w.page.goto(`${w.base}/rooms`);
  check("staying in: an old session is renewed on the next page", w.supabase.refreshed.length > 0 && (await w.signedIn()));
  check("staying in: a renewed session is never cached for others", /no-store/.test(response.headers()["cache-control"] ?? ""), response.headers()["cache-control"]);
  w.supabase.refreshed.length = 0;
  await w.page.goto(`${w.base}/chats`);
  check("staying in: a fresh session is left alone", w.supabase.refreshed.length === 0 && (await w.signedIn()));
  w.supabase.control.fail = [500, "unexpected_failure"];
  await w.page.goto(`${w.base}/rooms`);
  check("staying in: a Supabase outage doesn't break pages or sign out", (await w.page.locator("h1, h2").first().isVisible()) && (await w.signedIn()));
  await w.close();
}

async function notConnected() {
  const w = await world({ SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "", SUPABASE_SECRET_KEY: "", AUTH_BENCH: "" });
  check("not connected: the test bench is hidden", (await fetch(`${w.base}/auth-bench`).then((r) => r.text())).includes("noindex") && !(await w.page.goto(`${w.base}/auth-bench`).then(() => w.page.getByText("Account test bench").isVisible())));
  await w.page.goto(`${w.base}/`);
  check("not connected: Welcome still opens", await w.page.getByRole("link", { name: "Get started" }).isVisible());
  await w.page.goto(`${w.base}/homies`);
  check("not connected: the app still opens", w.page.url().endsWith("/homies"));
  await w.close();
}

await Promise.all([signingUp, loggingIn, resetting, google, stayingIn, notConnected].map((run) => run().catch((e) => check(`${run.name} (${e.message.split("\n")[0]})`, false))));
await browser.close();
console.log(failed ? `\n${failed} failed` : "\nAll account checks pass");
process.exit(failed ? 1 : 0);
