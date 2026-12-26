import "server-only";
import { authConfig } from "./auth/config";
import type { Homie } from "./types";

/**
 * Shrujal's own photos, for trying the app. They are in a private Supabase folder and not in the code, because the code is
 * public. Never on the live site, where one face on many made-up people would mislead. Deleting the folder removes them all.
 */
export const SAMPLE_PHOTOS = { folder: "sample-photos", count: 15 };
export const showSamplePhotos = () => process.env.VERCEL_ENV !== "production" && Boolean(authConfig()?.secretKey);

/** Gives the invented men a photo, always the same one for the same person. If it can't be opened, their drawing shows. */
export function withSamplePhotos(people: Homie[]): Homie[] {
  if (!showSamplePhotos()) return people;
  return people.map((h) => {
    const number = Number(h.id.match(/^sample-(\d+)$/)?.[1] ?? NaN);
    if (h.gender !== "man" || h.photo || Number.isNaN(number)) return h;
    return { ...h, photo: { src: `/sample-photo?n=${(Math.floor(number / 2) % SAMPLE_PHOTOS.count) + 1}`, direct: true, focus: "50% 10%" } };
  });
}
