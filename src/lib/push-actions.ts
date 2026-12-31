"use server";

import { pushConfig } from "./auth/config";
import { done } from "./call";
import { ring } from "./push";
import { isPushAddress } from "./web-push";

/** Remembers this phone for whoever is signed in. `hello` rings it once, so "on" is only ever said when it really works. */
export async function savePhone(given: unknown, hello: unknown): Promise<boolean> {
  const { endpoint, keys } = (given ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }, config = pushConfig();
  if (!config || typeof endpoint !== "string" || !isPushAddress(endpoint, config.local) || typeof keys?.p256dh !== "string" || typeof keys.auth !== "string" || !/^[\w-]{87}=?$/.test(keys.p256dh) || !/^[\w-]{22}(==)?$/.test(keys.auth)) return false;
  if (!(await done("save_push_device", { address: endpoint, key: keys.p256dh, secret: keys.auth }))) return false;
  if (hello !== true) return true;
  if ((await ring({ endpoint, p256dh: keys.p256dh, auth: keys.auth }, { title: "Notifications are on", body: "We'll tell you about matches, messages and room requests.", url: "/homies", tag: "hello" })) === "sent") return true;
  await done("drop_push_device", { address: endpoint });
  return false;
}
export async function dropPhone(endpoint: unknown) { return typeof endpoint === "string" && endpoint.length < 1000 && done("drop_push_device", { address: endpoint }); }
