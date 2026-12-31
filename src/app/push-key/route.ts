import { connection } from "next/server";
import { pushConfig } from "@/lib/auth/config";
import { publicKeyOf } from "@/lib/web-push";

/** What a browser needs to recognise our notifications, or null while they aren't set up. It is safe to share. */
export async function GET() {
  await connection();
  const config = pushConfig();
  return Response.json({ key: config && publicKeyOf(config.key) }, { headers: { "Cache-Control": "private, no-store" } });
}
