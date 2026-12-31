/**
 * Runs inside the page before the first paint, as plain text. So it can't use imports, and it has to be written
 * in JavaScript that every browser we support understands without help.
 *
 * - Shows once per launch. The browser forgets sessionStorage when the tab or installed app is closed, but
 *   keeps it through page changes, reloads, the trip to Google and a short time in the background.
 * - The first launch on a device plays in full. After that the logo and name are simply there and the heart beats once, so
 *   opening the app is quick.
 * - Leaves when the app is ready and the brand has been seen, on any tap or key, or after `max` at the latest.
 */
export const launch = `function (T) {
  var doc = document, html = doc.documentElement, splash = doc.getElementById("splash"), app = doc.currentScript.parentElement;
  var quick;
  try {
    if (sessionStorage.getItem("fyh-launched")) return;
    sessionStorage.setItem("fyh-launched", "1");
    quick = localStorage.getItem("fyh-seen-splash");
    localStorage.setItem("fyh-seen-splash", "1");
  } catch (e) { return; }

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var logo = splash.querySelector("img"), bar = doc.createElement("meta");
  var started = false, seen = false, ready = false, parsed = false, gone = false;

  function start() {
    if (started || gone) return;
    started = true;
    splash.dataset.phase = "play";
    setTimeout(function () { seen = true; check(); }, still ? 0 : quick ? T.again : T.stay);
  }
  function check() { if (seen && ready && parsed) leave(); }
  function leave() {
    if (gone) return;
    gone = true;
    app.inert = false;
    bar.remove();
    delete html.dataset.launch;
    splash.dataset.phase = "out";
    setTimeout(function () { delete splash.dataset.phase; }, still ? 0 : T.leave);
    removeEventListener("pointerdown", leave, true);
    removeEventListener("keydown", leave, true);
  }

  // The address bar and status bar match. The browser uses the first theme colour it finds.
  bar.name = "theme-color";
  bar.content = getComputedStyle(splash).backgroundColor;
  doc.head.prepend(bar);
  html.dataset.launch = "";
  if (quick) splash.dataset.pace = "quick";
  splash.dataset.phase = "wait";
  app.inert = true;

  // The clock starts once the first green frame is on screen, so a slow first paint doesn't eat the opening.
  function next() { requestAnimationFrame(function () { requestAnimationFrame(start); }); }
  if (logo.complete) next(); else logo.onload = logo.onerror = next;
  setTimeout(start, T.logo);
  doc.addEventListener("app-ready", function () { ready = true; check(); });
  doc.addEventListener("DOMContentLoaded", function () { parsed = true; check(); });
  addEventListener("pointerdown", leave, true);
  addEventListener("keydown", leave, true);
  setTimeout(leave, quick ? T.patience : T.max);
}`;
