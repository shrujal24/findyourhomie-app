// A small stand-in for Supabase Auth, for tests only. It gives the answers and error codes that
// Supabase documents. It does not prove that a real project is set up correctly.
import { createHash } from "node:crypto";
import { createServer } from "node:http";

export const CODE = "123456";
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

  const userOf = (email) => ({ id: `id-${email}`, aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: {}, identities: [], created_at: new Date().toISOString() });
  const session = (email) => {
    const exp = Math.floor(Date.now() / 1000) + control.tokenLife;
    const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: `id-${email}`, email, user_metadata: accounts[email] ?? {}, exp, aud: "authenticated", role: "authenticated", session_id: String(++sessions) })}.${b64("signature")}`;
    return { access_token, token_type: "bearer", expires_in: control.tokenLife, expires_at: exp, refresh_token: `refresh-${email}-${sessions}`, user: userOf(email) };
  };
  const emailFrom = (req) => { try { return JSON.parse(Buffer.from(req.headers.authorization.split(".")[1], "base64url")).email; } catch { return null; } };

  // The `homies` database function. It is tested for real against the database; this one hands over private
  // answers on purpose, to prove that the app wouldn't pass them on either.
  const homiesFor = (me) => [...profiles].filter(([id, p]) => id !== me && p.looking_status !== "found" && p.name && p.born && p.areas && p.intents?.some((i) => i !== "have"))
    .map(([id, p]) => ({ budget_min: null, budget_max: null, food: null, languages: null, photo: null, photo_hue: null, ...p, gender: p.gender === "unsaid" ? null : p.gender, id, age: 26 }));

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
      const me = emailFrom(req) && `id-${emailFrom(req)}/`, name = decodeURIComponent(path.slice("/storage/v1/object/photos/".length));
      if (control.fileFail) return error(500, "InternalError");
      if (req.method === "DELETE") { for (const p of body.prefixes) if (p.startsWith(me)) files.delete(p); return send(200, []); }
      const main = me && req.method === "GET" && homiesFor(me.slice(0, -1)).some((h) => h.photo === name);
      if (!me || !(main || name.startsWith(me))) return error(403, "AccessDenied");
      if (req.method === "POST") { files.set(name, bytes); return send(200, { Id: "1", Key: `photos/${name}` }); }
      if (!files.has(name)) return error(404, "NoSuchKey");
      res.writeHead(200, { "Content-Type": "image/jpeg" });
      return res.end(files.get(name));
    }
    if (path === "/rest/v1/rpc/homies") {
      const me = emailFrom(req) && `id-${emailFrom(req)}`;
      if (control.dataDelay) await new Promise((r) => setTimeout(r, control.dataDelay));
      if (control.dataFail || control.homiesFail) return error(503, "PGRST000", "Could not connect with the database");
      return me ? send(200, homiesFor(me)) : error(401, "42501", "permission denied for function homies");
    }
    if (path === "/rest/v1/profiles") {
      // The profiles table, reachable only with your own session and the public key, as its policies say.
      const me = emailFrom(req) && `id-${emailFrom(req)}`;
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
  return new Promise((done) => server.listen(port, () => done({ users, profiles, files, accounts, log, refreshed, control, close: () => { server.closeAllConnections(); server.close(); } })));
}
