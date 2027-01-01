// A small stand-in for Supabase Auth, for tests only. It gives the answers and error codes that
// Supabase documents. It does not prove that a real project is set up correctly.
import { createHash, randomUUID } from "node:crypto";
import { createServer } from "node:http";

export const CODE = "123456";
/** Everyone's id follows from their email, in the shape Supabase uses. */
export const idOf = (email) => createHash("sha256").update(email).digest("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*/, "$1-$2-$3-$4-$5");
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");

export function startAuthServer(port) {
  const users = new Map(); // email -> { password, confirmed }
  const profiles = new Map(); // user id -> their answers
  const files = new Map(); // photo path -> its bytes
  const accounts = { "google@example.com": { full_name: "Priya Sharma" } }; // What Google told us at sign-in.
  const log = []; // { path, scope, ip, key }
  const refreshed = [];
  let sessions = 0;
  const control = { fail: null, delay: 0, tokenLife: 3600, dataFail: false, dataDelay: 0 };

  const userOf = (email) => ({ id: idOf(email), aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: {}, identities: [], created_at: new Date().toISOString() });
  const session = (email) => {
    const exp = Math.floor(Date.now() / 1000) + control.tokenLife;
    const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: idOf(email), email, user_metadata: accounts[email] ?? {}, exp, aud: "authenticated", role: "authenticated", session_id: String(++sessions) })}.${b64("signature")}`;
    return { access_token, token_type: "bearer", expires_in: control.tokenLife, expires_at: exp, refresh_token: `refresh-${email}-${sessions}`, user: userOf(email) };
  };
  const emailFrom = (req) => { try { return JSON.parse(Buffer.from(req.headers.authorization.split(".")[1], "base64url")).email; } catch { return null; } };

  // The `homies` database function. It is tested for real against the database; this one hands over private
  // answers on purpose, to prove that the app wouldn't pass them on either.
  const homiesFor = (me) => [...profiles].filter(([id, p]) => id !== me && p.looking_status !== "found" && p.name && p.born && p.areas && p.intents?.some((i) => i !== "have"))
    .map(([id, p]) => ({ budget_min: null, budget_max: null, food: null, languages: null, photo: null, photo_hue: null, ...p, gender: p.gender === "unsaid" ? null : p.gender, id, age: 26 }));

  // Swipes, matches and messages. The real rules are tested against a real database; this one follows them closely
  // enough for two browsers to match and talk.
  const swipes = new Map(), matches = [], messages = [], blocks = [], reports = [];
  const between = (x, y) => matches.find((m) => m.people.includes(x) && m.people.includes(y));
  const visibleTo = (me) => homiesFor(me).filter((h) => !blocks.some((b) => b.includes(me) && b.includes(h.id)));
  const say = (match, sender, body, photo = null, id = randomUUID()) => {
    const had = messages.find((m) => m.id === id);
    if (had) return had;
    messages.push({ seq: messages.length + 1, id, match, sender, body, photo, sent_at: new Date().toISOString() });
    return messages.at(-1);
  };
  const like = (from, to, likes = true) => {
    const had = between(from, to);
    if (had) return had.ended ? { result: "gone" } : { result: "match", match: had.id };
    if (!visibleTo(from).some((h) => h.id === to)) return { result: "gone" };
    swipes.set(`${from}>${to}`, likes);
    if (!likes || !swipes.get(`${to}>${from}`)) return { result: "saved" };
    matches.push({ id: randomUUID(), people: [from, to], at: new Date().toISOString(), seen: { [from]: true }, read: {}, ended: false });
    return { result: "match", match: matches.at(-1).id };
  };
  /** Two people who matched earlier. `seen` lists who has been told. */
  const pair = (x, y, seen = []) => { matches.push({ id: randomUUID(), people: [x, y], at: new Date().toISOString(), seen: Object.fromEntries(seen.map((id) => [id, true])), read: {}, ended: false }); return matches.at(-1); };
  const ENDED = { problem: ["P0002", "chat ended"] };
  const functions = {
    homies: (me) => visibleTo(me).filter((h) => !swipes.has(`${me}>${h.id}`) && !between(me, h.id)),
    swipe: (me, { target, likes }) => like(me, target, likes),
    undo_swipe: (me, { target }) => (between(me, target) ? false : (swipes.delete(`${me}>${target}`), true)),
    forget_passes: (me) => { for (const [key, likes] of swipes) if (key.startsWith(`${me}>`) && !likes) swipes.delete(key); },
    mine: (me) => matches.filter((m) => m.people.includes(me) && !m.ended),
    unread: (me, m) => messages.filter((x) => x.match === m.id && x.sender !== me && x.seq > (m.read[me] ?? 0)).length,
    my_matches: (me) => functions.mine(me).map((m) => {
      const them = m.people.find((p) => p !== me), last = messages.findLast((x) => x.match === m.id), p = profiles.get(them);
      return { budget_min: null, budget_max: null, food: null, languages: null, photo: null, photo_hue: null, ...p, gender: null, id: them, age: 26, match_id: m.id, matched_at: m.at, seen: Boolean(m.seen[me]), last_body: last?.body ?? null, last_photo: Boolean(last?.photo), last_mine: last ? last.sender === me : null, last_at: last?.sent_at ?? null, unread: functions.unread(me, m) };
    }).sort((x, y) => (y.last_at ?? y.matched_at).localeCompare(x.last_at ?? x.matched_at)),
    chat_pulse: (me) => { const mine = functions.mine(me); return { fresh: mine.filter((m) => !m.seen[me]).length, unread: mine.reduce((n, m) => n + functions.unread(me, m), 0), requests: 0, homies: `${functions.homie_requests(me).length}.0`, notices: 0, suspended: false, mark: `${mine.length}-${Math.max(0, ...messages.filter((x) => mine.some((m) => m.id === x.match)).map((x) => x.seq))}` }; },
    homie_requests: (me) => visibleTo(me).filter((h) => swipes.get(`${h.id}>${me}`) && !swipes.has(`${me}>${h.id}`) && !between(me, h.id)).map((h) => ({ ...h, asked_at: new Date().toISOString() })),
    see_match: (me, { match }) => { const m = functions.mine(me).find((x) => x.id === match); if (m) m.seen[me] = true; },
    read_chat: (me, { match, up_to }) => { const m = functions.mine(me).find((x) => x.id === match); if (m) { m.seen[me] = true; m.read[me] = Math.max(m.read[me] ?? 0, up_to); } },
    chat_messages: (me, { match, after, before }) => {
      if (!functions.mine(me).some((m) => m.id === match)) return ENDED;
      const rows = messages.filter((x) => x.match === match && (after === null || x.seq > after) && (before === null || x.seq < before)).map((x) => ({ seq: x.seq, id: x.id, mine: x.sender === me, body: x.body, photo: x.photo, sent_at: x.sent_at }));
      return after === null ? rows.slice(-50) : rows.slice(0, 50);
    },
    send_message: (me, { match, message, words, picture }) => {
      if (!functions.mine(me).some((m) => m.id === match)) return ENDED;
      const { seq, sent_at } = say(match, me, words ?? null, picture ?? null, message);
      return [{ seq, sent_at }];
    },
    unmatch: (me, { match }) => { const m = functions.mine(me).find((x) => x.id === match); if (m) m.ended = true; },
    block_homie: (me, { target }) => { blocks.push([me, target]); const m = between(me, target); if (m) m.ended = true; },
    report_homie: (me, { target, why, words }) => { reports.push({ from: me, about: target, why, words }); },
    // Rooms, stories and the rest are tested against the real rules in rooms.mjs. Here there are none yet.
    ...Object.fromEntries(["open_rooms", "my_rooms", "my_saved_rooms", "incoming_requests", "sent_requests", "my_notices", "shown_stories", "my_stories", "my_blocks"].map((name) => [name, () => []])),
    my_account: () => ({ admin: false, suspended: null }),
    homie_more: () => null,
  };

  const server = createServer(async (req, res) => {
    const parts = [];
    for await (const part of req) parts.push(part);
    const bytes = Buffer.concat(parts), raw = req.headers["content-type"] === "image/jpeg" ? "" : bytes.toString();
    const url = new URL(req.url, `http://localhost:${port}`);
    if (url.pathname === "/google/token") {
      // Google's side of the swap. `control.asked` is what the app sent the browser to Google with.
      const form = new URLSearchParams(raw), asked = control.asked;
      const ok = form.get("code") === "good" && form.get("client_secret") === "sb_secret_google" && form.get("redirect_uri") === asked.get("redirect_uri") && createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url") === asked.get("code_challenge");
      res.writeHead(ok ? 200 : 400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(ok ? { id_token: "signed-by-google", access_token: "google-access" } : { error: "invalid_grant" }));
    }
    const body = raw ? JSON.parse(raw) : {};
    const path = url.pathname.replace("/auth/v1", "");
    log.push({ path, scope: url.searchParams.get("scope"), ip: req.headers["sb-forwarded-for"], key: req.headers.apikey });
    const send = (status, value) => { res.writeHead(status, { "Content-Type": "application/json", "X-Supabase-Api-Version": "2024-01-01" }); res.end(value === undefined ? "" : JSON.stringify(value)); };
    const error = (status, code, message = code) => send(status, { code, message });
    if (path.startsWith("/storage/v1/object/photos")) {
      // Private files: each person reaches only the folder named after them.
      const me = emailFrom(req) && `${idOf(emailFrom(req))}/`, name = decodeURIComponent(path.slice("/storage/v1/object/photos/".length));
      if (control.fileFail) return error(500, "InternalError");
      if (req.method === "DELETE") { for (const p of body.prefixes) if (p.startsWith(me)) files.delete(p); return send(200, []); }
      const main = me && req.method === "GET" && homiesFor(me.slice(0, -1)).some((h) => h.photo === name);
      if (!me || !(main || name.startsWith(me))) return error(403, "AccessDenied");
      if (req.method === "POST") { files.set(name, bytes); return send(200, { Id: "1", Key: `photos/${name}` }); }
      if (!files.has(name)) return error(404, "NoSuchKey");
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      return res.end(files.get(name));
    }
    if (path.startsWith("/storage/v1/object/chat-photos")) {
      // match / sender / file: only the two people in an open chat, and each adds only their own.
      const me = emailFrom(req) && idOf(emailFrom(req)), name = path.slice("/storage/v1/object/chat-photos/".length), [match, sender] = name.split("/");
      if (control.fileFail) return error(500, "InternalError");
      if (!me || !functions.mine(me).some((m) => m.id === match) || (req.method === "POST" && sender !== me)) return error(403, "AccessDenied");
      if (req.method === "POST") { files.set(name, bytes); return send(200, { Id: "1", Key: name }); }
      if (!files.has(name)) return error(404, "NoSuchKey");
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      return res.end(files.get(name));
    }
    const wanted = path.startsWith("/rest/v1/rpc/") && path.slice("/rest/v1/rpc/".length);
    if (wanted && wanted !== "homies") {
      const me = emailFrom(req) && idOf(emailFrom(req));
      if (control.chatDelay) await new Promise((r) => setTimeout(r, control.chatDelay));
      if (control.dataFail || control.chatFail === true || control.chatFail === wanted) return error(503, "PGRST000", "Could not connect with the database");
      if (!me || req.headers.apikey !== "sb_publishable_test") return error(401, "42501", "permission denied for function");
      const answer = functions[wanted](me, body);
      return answer?.problem ? error(400, ...answer.problem) : send(200, answer ?? null);
    }
    if (path === "/rest/v1/rpc/homies") {
      const me = emailFrom(req) && idOf(emailFrom(req));
      if (control.dataDelay) await new Promise((r) => setTimeout(r, control.dataDelay));
      if (control.dataFail || control.homiesFail) return error(503, "PGRST000", "Could not connect with the database");
      return me ? send(200, functions.homies(me)) : error(401, "42501", "permission denied for function homies");
    }
    if (path === "/rest/v1/profiles") {
      // The profiles table, reachable only with your own session and the public key, as its policies say.
      const me = emailFrom(req) && idOf(emailFrom(req));
      if (control.dataDelay) await new Promise((r) => setTimeout(r, control.dataDelay));
      if (control.dataFail || (me && control.dataFailFor === me)) return error(503, "PGRST000", "Could not connect with the database");
      if (!me || req.headers.apikey !== "sb_publishable_test") return error(401, "42501", "permission denied for table profiles");
      if (req.method === "GET") return send(200, url.searchParams.get("user_id") === `eq.${me}` && profiles.has(me) ? [profiles.get(me)] : []);
      if (body.user_id !== me) return error(403, "42501", "new row violates row-level security policy");
      log.at(-1).body = body;
      const { user_id, ...answers } = body;
      profiles.set(user_id, { intents: null, food: null, name: null, born: null, gender: null, occupation: null, workplace: null, photo: null, photo_hue: null, ...profiles.get(user_id), ...answers });
      return send(201);
    }
    if (control.delay) await new Promise((r) => setTimeout(r, control.delay));
    if (control.fail) return error(...control.fail);
    const user = users.get(body.email);

    if (path === "/signup") {
      if (!user) users.set(body.email, { password: body.password, confirmed: false });
      return send(200, userOf(body.email));
    }
    if (path === "/resend" || path === "/recover") return send(200, {});
    if (path === "/verify") {
      if (!user || body.token !== CODE) return error(403, "otp_expired", "Token has expired or is invalid");
      user.confirmed = true;
      return send(200, session(body.email));
    }
    if (path === "/token") {
      const grant = url.searchParams.get("grant_type");
      if (grant === "refresh_token") { refreshed.push(body.refresh_token); return send(200, session(body.refresh_token.split("-").slice(1, -1).join("-"))); }
      if (grant === "id_token") {
        const nonce = createHash("sha256").update(body.nonce ?? "").digest("hex");
        return body.provider === "google" && body.id_token === "signed-by-google" && nonce === control.asked.get("nonce") ? send(200, session("google@example.com")) : error(400, "bad_id_token");
      }
      if (grant === "pkce") return body.auth_code === "good" && body.code_verifier ? send(200, session("google@example.com")) : error(400, "bad_code_verifier");
      if (!user || user.password !== body.password) return error(400, "invalid_credentials", "Invalid login credentials");
      return user.confirmed ? send(200, session(body.email)) : error(400, "email_not_confirmed", "Email not confirmed");
    }
    if (path === "/user") {
      const email = emailFrom(req);
      if (!email) return error(403, "bad_jwt");
      if (req.method === "PUT") {
        const me = users.get(email);
        if (me.password === body.password) return error(422, "same_password");
        me.password = body.password;
      }
      return send(200, userOf(email));
    }
    if (path === "/logout") return send(204);
    if (path === "/authorize") { res.writeHead(302, { Location: `${url.searchParams.get("redirect_to")}?${control.google}` }); return res.end(); }
    return error(404, "not_found");
  });
  return new Promise((done) => server.listen(port, () => done({ users, profiles, files, swipes, matches, messages, blocks, reports, like, say, pair, accounts, log, refreshed, control, close: () => { server.closeAllConnections(); server.close(); } })));
}
