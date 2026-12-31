import { createClient } from "@supabase/supabase-js";
import { authConfig } from "@/lib/auth/config";
import { getDb } from "@/lib/db";
import { noPhoto, photoResponse } from "@/lib/photo-response";
import { SAMPLE_PHOTOS, showSamplePhotos } from "@/lib/sample-photos";

/** A made-up person's photo, `n` from 1. Only for someone signed in. Nobody can open the folder directly, so the server key fetches it. */
export async function GET(request: Request) {
  const n = new URL(request.url).searchParams.get("n") ?? "", config = authConfig();
  if (!showSamplePhotos() || !config?.secretKey || !/^[1-9]\d?$/.test(n) || Number(n) > SAMPLE_PHOTOS.count) return noPhoto();
  if ("problem" in (await getDb())) return noPhoto();
  const server = createClient(config.url, config.secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return photoResponse(server.storage.from(SAMPLE_PHOTOS.folder), `${n}.jpg`, 7 * 24 * 3600);
}
