import "server-only";
import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { authConfig } from "./auth/config";

const TIMEOUT_MS = 10_000;

async function connect() {
  const config = authConfig();
  if (!config) return { problem: "not_ready" } as const;
  const store = await cookies();
  const client = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // A page can't set cookies while it renders. The proxy has already renewed the session by then.
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !config.url.startsWith("http://") },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }) },
  });
  // getClaims checks the signature. The cookie alone proves nothing, since anyone can write one.
  const { data, error } = await client.auth.getClaims();
  if (error && isAuthRetryableFetchError(error)) return { problem: "unavailable" } as const;
  return { client, claims: data?.claims } as const;
}

/**
 * Reads and writes tables as the signed-in person. It only ever carries the public key and their own
 * session, so the database's Row Level Security decides what they can reach.
 */
export async function getDb() {
  const to = await connect();
  if ("problem" in to) return { problem: to.problem! } as const;
  const { client, claims } = to;
  if (!claims) return { problem: "signed_out" } as const;
  const bucket = (name: string) => client.storage.from(name);
  return { userId: claims.sub, claims, photos: bucket("photos"), chatPhotos: bucket("chat-photos"), roomPhotos: bucket("room-photos"), storyPhotos: bucket("story-photos"), from: client.from.bind(client) as typeof client.from, rpc: client.rpc.bind(client) as typeof client.rpc } as const;
}

/** The same, but visitors without an account may come in too, for the few things the database opens to everyone: a shared room, stories and their photos. */
export async function getOpenDb() {
  const to = await connect();
  if ("problem" in to) return { problem: to.problem! } as const;
  const { client, claims } = to;
  return { userId: claims?.sub ?? null, roomPhotos: client.storage.from("room-photos"), storyPhotos: client.storage.from("story-photos"), rpc: client.rpc.bind(client) as typeof client.rpc } as const;
}

/** A signed-in connection. */
export type Db = Extract<Awaited<ReturnType<typeof getDb>>, { userId: string }>;
