// Turns the teal and coral of our approved clay objects into forest green and gold, and leaves their shape, light and
// shading alone. The originals in designs/04-onboarding stay as they are; the copies land in designs/05-forest/assets/clay.
// Run it again after replacing an original: node scripts/recolour-clay.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const FROM = "designs/04-onboarding/assets", TO = "designs/05-forest/assets/clay";
const FOREST = { hue: 163, light: (l) => l * 0.74, chroma: 0.72 }, GOLD = { hue: 82, light: (l) => 1 - (1 - l) * 0.6, chroma: 1 }, LEAF = { hue: 158, light: (l) => 1 - (1 - l) * 0.82, chroma: 0.5 };
// Coral is lighter than teal, so it needs more darkening to reach the same green.
const DEEP = { hue: 163, light: (l) => l * 0.6, chroma: 0.5 };
// [file, what teal becomes, what coral becomes]. null keeps it, so chai cups, wood, wine and the dog's tongue stay natural.
const OBJECTS = [
  ["quiz/armchair", FOREST, GOLD], ["quiz/backpack", FOREST, GOLD], ["quiz/bed", FOREST, GOLD], ["quiz/calendar", FOREST, GOLD], ["quiz/clock", FOREST, GOLD], ["quiz/confetti", FOREST, DEEP],
  ["quiz/desk-and-backpack", FOREST, GOLD], ["quiz/dog", FOREST, null], ["quiz/no-pets", FOREST, GOLD], ["quiz/party-hats", FOREST, LEAF], ["quiz/paw", FOREST, DEEP],
  ["quiz/spray", FOREST, GOLD], ["quiz/towels", FOREST, GOLD], ["house-from-mockup", FOREST, DEEP], ["key-from-mockup", FOREST, DEEP],
];
const TEAL_HUE = 180, CORAL_HUE = 28;

const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
function toLch(r, g, b) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, B), ((Math.atan2(B, a) * 180) / Math.PI + 360) % 360];
}
function toRgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => gam(Math.min(1, Math.max(0, v))));
}
const smooth = (from, to, v) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

mkdirSync(TO, { recursive: true });
for (const [file, teal, coral] of OBJECTS) {
  const { data, info } = await sharp(`${FROM}/${file}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const [L, C, h] = toLch(data[i], data[i + 1], data[i + 2]);
    // How much of each colour this pixel is. It falls away softly, so edges between two materials stay clean.
    for (const [to, share] of [[teal, (1 - smooth(22, 42, apart(h, TEAL_HUE))) * smooth(0.015, 0.05, C)], [coral, (1 - smooth(11, 19, apart(h, CORAL_HUE))) * smooth(0.06, 0.11, C)]]) {
      if (!to || share <= 0) continue;
      const next = toRgb(to.light(L), C * to.chroma, to.hue);
      for (let k = 0; k < 3; k++) data[i + k] = Math.round(data[i + k] * (1 - share) + next[k] * share);
      break;
    }
  }
  const name = file.split("/").at(-1).replace("-from-mockup", "");
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(`${TO}/${name}.png`);
}
console.log(`${OBJECTS.length} clay objects recoloured into ${TO}`);
