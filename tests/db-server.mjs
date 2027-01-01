// A stand-in for Supabase that runs our real database scripts, so browser tests meet the real rules. The database is
// PGlite, which is Postgres in one process. It isn't one of our packages: run `npm i --no-save @electric-sql/pglite` first,
// or point PGLITE at a copy.
import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";

const { PGlite } = await import(process.env.PGLITE ?? "@electric-sql/pglite").catch(() => { console.error("These tests need PGlite: npm i --no-save @electric-sql/pglite"); process.exit(1); });
export const CODE = "123456";
/** Someone who changed their email keeps their id. */
const moved = new Map(), changing = new Map();
const idOf = (email) => moved.get(email) ?? createHash("sha256").update(email).digest("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*/, "$1-$2-$3-$4-$5");
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const NAME = /^[a-z_]+$/;

const SETUP = `create role anon; create role authenticated; create role service_role; create schema auth; create schema storage;
grant usage on schema auth, storage, public to anon, authenticated, service_role;
create table auth.users (id uuid primary key, email text, created_at timestamptz default now(), last_sign_in_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.me', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (bucket_id text, name text, primary key (bucket_id, name)); alter table storage.objects enable row level security; grant select, insert, delete on storage.objects to authenticated, anon;
create function storage.foldername(name text) returns text[] language sql as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
alter default privileges in schema public grant execute on functions to anon, authenticated;`;

export async function startDbServer(port) {
  const db = new PGlite(), users = new Map(), files = new Map(), control = { fail: null, delay: 0 }, log = [];
  await db.exec(SETUP);
  for (const file of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  const functions = new Map((await db.query(`select p.proname as name, p.proretset as many, p.prorettype = 'void'::regtype as nothing, coalesce(p.proargnames, '{}') as names, (select coalesce(array_agg(format_type(t, null) order by n), '{}') from unnest(p.proargtypes) with ordinality x(t, n)) as types from pg_proc p where p.pronamespace = 'public'::regnamespace`)).rows.map((f) => [f.name, f]));
  /** Runs something as one person, or as a visitor, with only what their role may do. */
  const as = (me, sql, values = [], role = me ? "authenticated" : "anon") => db.transaction(async (tx) => {
    await tx.exec(`select set_config('test.me', '${me ?? ""}', true); set local role ${role}`);
    return (await tx.query(sql, values)).rows;
  });
  const session = (email) => {
    const exp = Math.floor(Date.now() / 1000) + 3600, user = { id: idOf(email), aud: "authenticated", role: "authenticated", email, app_metadata: { providers: ["email"] }, user_metadata: {}, identities: [], created_at: new Date().toISOString() };
    return { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, email, app_metadata: user.app_metadata, exp, aud: "authenticated", role: "authenticated", session_id: randomUUID() })}.${b64("signature")}`, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: `refresh-${email}`, user };
  };

  const server = createServer(async (req, res) => {
    const parts = []; for await (const part of req) parts.push(part);
    const bytes = Buffer.concat(parts), url = new URL(req.url, `http://localhost:${port}`), path = url.pathname, image = req.headers["content-type"] === "image/jpeg", body = !image && bytes.length ? JSON.parse(bytes.toString()) : {};
    const send = (status, value) => { res.writeHead(status, { "Content-Type": "application/json", "X-Supabase-Api-Version": "2024-01-01" }); res.end(value === undefined ? "" : JSON.stringify(value)); };
    const error = (status, code, message = code) => send(status, { code, message });
    let email = null; try { email = JSON.parse(Buffer.from(req.headers.authorization.split(".")[1], "base64url")).email; } catch {}
    const me = email && users.has(email) ? idOf(email) : null, server = req.headers.apikey === "sb_secret_test";
    log.push(`${req.method} ${path}`);
    try {
      if (control.delay) await new Promise((r) => setTimeout(r, control.delay));
      if (control.fail && path.includes(control.fail)) return error(503, "PGRST000", "Could not connect with the database");
      if (path.startsWith("/rest/v1/rpc/")) {
        const f = functions.get(path.slice(13));
        if (!f) return error(404, "PGRST202", "no such function");
        const given = Object.keys(body), args = given.map((k, i) => { if (!f.names.includes(k)) throw Object.assign(new Error(`no argument ${k}`), { code: "PGRST202" }); return `${k} => $${i + 1}::${f.types[f.names.indexOf(k)]}`; });
        const rows = await as(me, f.nothing ? `select public.${f.name}(${args}) is null` : `select to_jsonb(f) as j from public.${f.name}(${args}) f`, Object.values(body), server ? "service_role" : undefined);
        return send(200, f.nothing ? null : f.many ? rows.map((r) => r.j) : (rows[0]?.j ?? null));
      }
      if (path.startsWith("/rest/v1/")) {
        const table = path.slice(9), where = [...url.searchParams].filter(([, v]) => v.startsWith("eq.")), columns = (url.searchParams.get("select") ?? "*").split(",");
        if (![table, ...where.map(([k]) => k), ...Object.keys(body)].every((n) => NAME.test(n))) return error(400, "bad", "bad name");
        const clause = (from) => (where.length ? ` where ${where.map(([k], i) => `${k}::text = $${from + i + 1}`).join(" and ")}` : ""), eq = where.map(([, v]) => v.slice(3)), keys = Object.keys(body);
        if (req.method === "GET") return send(200, await as(me, `select ${columns} from public.${table}${clause(0)}`, eq));
        if (req.method === "POST") {
          const merge = req.headers.prefer?.includes("merge-duplicates");
          await as(me, `insert into public.${table} (${keys}) values (${keys.map((_, i) => `$${i + 1}`)})${merge ? ` on conflict (user_id) do update set ${keys.map((k) => `${k} = excluded.${k}`)}` : ""}`, Object.values(body));
          return send(201);
        }
        if (req.method === "PATCH") return send(200, await as(me, `update public.${table} set ${keys.map((k, i) => `${k} = $${i + 1}`)}${clause(keys.length)} returning ${columns}`, [...Object.values(body), ...eq]));
      }
      if (path.startsWith("/storage/v1/object/")) {
        const [bucket, ...rest] = decodeURIComponent(path.slice(19)).split("/"), name = rest.join("/");
        if (req.method === "POST") { await as(me, "insert into storage.objects values ($1, $2)", [bucket, name]); files.set(`${bucket}/${name}`, bytes); return send(200, { Id: "1", Key: name }); }
        if (req.method === "DELETE") {
          const sql = "delete from storage.objects where bucket_id = $1 and name = any ($2) returning name", gone = server ? (await db.query(sql, [bucket, body.prefixes])).rows : await as(me, sql, [bucket, body.prefixes]);
          gone.forEach((g) => files.delete(`${bucket}/${g.name}`)); return send(200, gone);
        }
        if (!server && !(await as(me, "select 1 from storage.objects where bucket_id = $1 and name = $2", [bucket, name])).length) return error(404, "NoSuchKey");
        res.writeHead(200, { "Content-Type": "image/jpeg" }); return res.end(files.get(`${bucket}/${name}`));
      }
      if (path.startsWith("/auth/v1/admin/users/")) {
        if (!server) return error(403, "not_admin");
        const id = path.split("/").at(-1), owns = await db.query("select 1 from storage.objects where split_part(name, '/', 1) = $1", [id]);
        if (owns.rows.length) return error(500, "unexpected_failure", "still owns files");
        await db.query("delete from auth.users where id = $1", [id]); for (const e of users.keys()) if (idOf(e) === id) users.delete(e);
        return send(200, {});
      }
      if (path === "/auth/v1/token") {
        if (url.searchParams.get("grant_type") === "refresh_token") return send(200, session(body.refresh_token.slice(8)));
        return users.get(body.email) === body.password ? send(200, session(body.email)) : error(400, "invalid_credentials");
      }
      if (path === "/auth/v1/verify" && body.type === "email_change") {
        // As the real project does with "Secure email change" on: both addresses have a code, and only the second one finishes it.
        const [from, c] = [...changing].find(([old, { to }]) => old === body.email || to === body.email) ?? [];
        if (!c || body.token !== (body.email === c.to ? CODE : "654321")) return error(403, "otp_expired");
        c.ok.add(body.email);
        if (c.ok.size < 2) return send(200, { code: 200, msg: "Confirmation link accepted. Please proceed to confirm link sent to the other email" });
        moved.set(c.to, idOf(from)); users.set(c.to, users.get(from)); users.delete(from); changing.delete(from);
        await db.query("update auth.users set email = $1 where id = $2", [c.to, idOf(c.to)]);
        return send(200, session(c.to));
      }
      if (path === "/auth/v1/user" && req.method === "PUT" && body.email) {
        if (!me) return error(403, "user_not_found");
        if (users.has(body.email)) return error(422, "email_exists");
        changing.set(email, { to: body.email, ok: new Set() });
        return send(200, session(email).user);
      }
      if (path === "/auth/v1/verify") return body.token === CODE ? send(200, session(body.email)) : error(403, "otp_expired");
      if (path === "/auth/v1/user") { if (!me) return error(403, "user_not_found"); if (req.method === "PUT") users.set(email, body.password); return send(200, session(email).user); }
      if (path === "/auth/v1/recover") return send(200, {});
      if (path === "/auth/v1/logout") return send(204);
      return error(404, "not_found");
    } catch (e) { if (process.env.SHOW) console.log("  database said:", path, e.code, e.message); return error(e.code === "42501" ? 403 : 400, e.code ?? "XX000", e.message); }
  });
  await new Promise((done) => server.listen(port, done));
  return {
    db, files, log, control, idOf,
    async add(email, profile) {
      const id = idOf(email); users.set(email, "chai-and-samosa");
      await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
      if (profile) { const keys = Object.keys(profile); await db.query(`insert into public.profiles (user_id, ${keys}) values ($1, ${keys.map((_, i) => `$${i + 2}`)})`, [id, ...Object.values(profile)]); }
      return id;
    },
    rows: async (sql, values) => (await db.query(sql, values)).rows,
    close: () => { server.closeAllConnections(); server.close(); },
  };
}
