// Picks the colour a photo is remembered by, such as someone's blue dress, to tint the card around it.
// Run it once, when a photo is uploaded, and save the number with the photo. Showing a card then costs nothing.
import type { Homie } from "./types";

/** sRGB (0 to 255) to OKLCH, where equal lightness looks equally light in every hue. */
function toOklch(r: number, g: number, b: number) {
  const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { light: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, chroma: Math.hypot(a, bb), hue: (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360 };
}

/** The hue to tint someone's card with: from their photo, or from the clothes in their illustration. */
export function cardHue({ photo, look }: Pick<Homie, "photo" | "look">) {
  if (photo) return photo.hue ?? null;
  if (!look) return null;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(look.top.slice(i, i + 2), 16));
  return photoHue([r, g, b, 255]);
}

const BINS = 24;
const WIDTH = 360 / BINS;

/**
 * The most vivid hue in a photo, 0 to 359, or null for a black and white or very muted one.
 * `pixels` is RGBA, as a canvas gives it. A 64 px wide copy of the photo is plenty.
 * Skin, hair and wood tones are left out: a card is never coloured by someone's skin.
 */
export function photoHue(pixels: ArrayLike<number>): number | null {
  const score = new Array<number>(BINS).fill(0);
  let counted = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const { light, chroma, hue } = toOklch(pixels[i], pixels[i + 1], pixels[i + 2]);
    if (chroma < 0.05 || light < 0.2 || light > 0.95) continue;
    if (hue > 20 && hue < 85 && chroma < 0.15) continue;
    counted++;
    score[Math.floor(hue / WIDTH) % BINS] += chroma ** 2;
  }
  if (counted < pixels.length / 4 / 100) return null;
  // Counting the neighbours too stops one colour being split across two bins and losing.
  const total = (i: number) => score[i] + (score[(i + 1) % BINS] + score[(i + BINS - 1) % BINS]) / 2;
  const best = score.reduce((top, _, i) => (total(i) > total(top) ? i : top), 0);
  return Math.round((best + 0.5) * WIDTH);
}
