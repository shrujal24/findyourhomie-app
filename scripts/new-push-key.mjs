// Makes our signing key for phone notifications and puts it in .env.local, unless one is there already. It never prints
// the key. Copy it from that file into Vercel as PUSH_PRIVATE_KEY. Changing it later turns notifications off for everyone
// until they next open the app. Run: npm run push:key
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { newPrivateKey } from "../src/lib/web-push.ts";

const FILE = ".env.local", now = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";
if (/^PUSH_PRIVATE_KEY=.+/m.test(now)) console.log(`${FILE} already has a PUSH_PRIVATE_KEY. Nothing changed.`);
else {
  appendFileSync(FILE, `${now && !now.endsWith("\n") ? "\n" : ""}PUSH_PRIVATE_KEY=${newPrivateKey()}\n`);
  console.log(`Added PUSH_PRIVATE_KEY to ${FILE}. Copy it into Vercel's environment variables too.`);
}
