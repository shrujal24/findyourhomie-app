// The see-through layer behind words on a photo. It takes its colour from the bottom of that photo, so a green shirt gives
// a green glow, and it is only as strong as white text needs to stay readable there.
type RGB = readonly [number, number, number];

const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const light = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
/** The layer itself is never lighter than this, so it always darkens. */
const DARK = 0.07;
/** Contrast with white. The rule is 4.5; the extra covers small bright spots that averaging hides. */
const WANTED = 5.2;

const BINS = 12;
/** The colour you'd name if asked: the strongest one, averaged. A plain average of a blue shirt and a white wall is only grey. */
function mainColour(spots: readonly RGB[]): RGB {
  const strength = (s: RGB) => (Math.max(...s) - Math.min(...s)) / 255;
  const hueOf = ([r, g, b]: RGB) => {
    const top = Math.max(r, g, b), range = top - Math.min(r, g, b) || 1;
    const hue = top === r ? (g - b) / range : top === g ? 2 + (b - r) / range : 4 + (r - g) / range;
    return ((hue + 6) % 6) * 60;
  };
  const bin = (s: RGB) => Math.floor((hueOf(s) / 360) * BINS);
  // Skin and wood. They count for less, so someone's shirt decides and not their arm.
  const skin = (s: RGB) => { const hue = hueOf(s); return hue > 10 && hue < 42 && strength(s) * 255 < Math.max(...s) * 0.7; };
  const score = new Array<number>(BINS).fill(0);
  for (const s of spots) score[bin(s)] += strength(s) * (skin(s) ? 0.25 : 1);
  const best = score.indexOf(Math.max(...score));
  // Its neighbours are the same colour in other light. Greys, whites and blacks have no say, unless there is nothing else.
  const near = spots.filter((s) => strength(s) > 0.1 && [0, 1, BINS - 1].includes((bin(s) - best + BINS) % BINS));
  const from = near.length >= spots.length * 0.08 ? near : spots;
  return [0, 1, 2].map((i) => from.reduce((sum, s) => sum + s[i], 0) / from.length) as unknown as RGB;
}

/** `spots` are the colours under the words. The first `counted` of them choose the colour, all of them the strength. */
export function shadeFor(spots: readonly RGB[], counted = spots.length): string {
  const mean = mainColour(spots.slice(0, counted));
  // A little more vivid, because averages are always duller than the photo looks.
  const grey = (mean[0] + mean[1] + mean[2]) / 3;
  let tint = mean.map((v) => Math.min(255, Math.max(0, grey + (v - grey) * 1.5))) as unknown as RGB;
  while (light(tint) > DARK) tint = tint.map((v) => v * 0.94) as unknown as RGB;
  const brightest = spots.reduce((a, b) => (light(b) > light(a) ? b : a));
  let strength = 0.45;
  while (strength < 0.95 && 1.05 / (light(tint.map((v, i) => v * strength + brightest[i] * (1 - strength)) as unknown as RGB) + 0.05) < WANTED) strength += 0.02;
  return `rgb(${tint.map(Math.round).join(" ")} / ${strength.toFixed(2)})`;
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as RGB;
/** For a drawn person: the colour of their clothes. */
export const shadeForDrawing = ({ top, backdrop }: { top: string; backdrop: string }) => shadeFor([hex(top), hex(backdrop)], 1);

const WIDE = 48, COLUMNS = 8, ROWS = 6;

/** Reads the lower part of a loaded photo, as it is cropped on screen. Null if the browser won't let us look. */
export function shadeOf(img: HTMLImageElement): string | null {
  const { naturalWidth: w, naturalHeight: h, clientWidth: boxW, clientHeight: boxH } = img;
  if (!w || !h || !boxW || !boxH) return null;
  const tall = Math.max(ROWS, Math.min(160, Math.round((WIDE * h) / w)));
  const pen = Object.assign(document.createElement("canvas"), { width: WIDE, height: tall }).getContext("2d", { willReadFrequently: true });
  if (!pen) return null;
  try {
    pen.drawImage(img, 0, 0, WIDE, tall);
    // The part object-fit: cover leaves showing.
    const scale = Math.max(boxW / w, boxH / h), seenW = boxW / scale / w, seenH = boxH / scale / h;
    const [x, y] = getComputedStyle(img).objectPosition.split(" ").map((p) => (p.endsWith("%") ? parseFloat(p) / 100 : 0.5));
    const left = (1 - seenW) * x * WIDE, top = ((1 - seenH) * y + seenH * 0.55) * tall, width = seenW * WIDE, height = seenH * 0.45 * tall;
    const { data } = pen.getImageData(0, 0, WIDE, tall), spots: RGB[] = [];
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLUMNS; col++) {
      const px = Math.min(WIDE - 1, Math.floor(left + ((col + 0.5) / COLUMNS) * width)), py = Math.min(tall - 1, Math.floor(top + ((row + 0.5) / ROWS) * height));
      const i = (py * WIDE + px) * 4;
      spots.push([data[i], data[i + 1], data[i + 2]]);
    }
    return shadeFor(spots);
  } catch { return null; }
}
