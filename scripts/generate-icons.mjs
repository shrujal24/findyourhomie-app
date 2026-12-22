// Builds the app icons from the brand logo. Run with: npm run icons
// The large logo is the source because logo-mark.png is only 192 px wide,
// which would look blurry at 512 px. Pixels are cropped and resized, never redrawn.
import sharp from "sharp";

const SOURCE = "public/brand/Findyourhomielogo.png";
// The teal circle in the 1254 px source, cropped a little tight so no cream edge shows.
const CIRCLE = { cx: 625, cy: 630, r: 560 };
const size = CIRCLE.r * 2;

const mask = Buffer.from(
  `<svg width="${size}" height="${size}"><circle cx="${CIRCLE.r}" cy="${CIRCLE.r}" r="${CIRCLE.r}"/></svg>`,
);
const square = await sharp(SOURCE)
  .extract({ left: CIRCLE.cx - CIRCLE.r, top: CIRCLE.cy - CIRCLE.r, width: size, height: size })
  .png()
  .toBuffer();
const circle = await sharp(square)
  .ensureAlpha()
  .composite([{ input: mask, blend: "dest-in" }])
  .png()
  .toBuffer();

// Sample the logo's own teal so the full-bleed icons blend with the circle.
const { data } = await sharp(square)
  .extract({ left: Math.round(size * 0.47), top: Math.round(size * 0.05), width: 40, height: 40 })
  .resize(1, 1)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const teal = { r: data[0], g: data[1], b: data[2] };

const round = (px, out) => sharp(circle).resize(px, px).png({ compressionLevel: 9 }).toFile(out);
// iPhone and Android crop these to their own shape, so the teal fills the corners.
const fullBleed = async (px, out) =>
  sharp({ create: { width: px, height: px, channels: 3, background: teal } })
    .composite([{ input: await sharp(circle).resize(px, px).png().toBuffer() }])
    .png({ compressionLevel: 9 })
    .toFile(out);

await Promise.all([
  round(192, "public/icons/icon-192.png"),
  round(512, "public/icons/icon-512.png"),
  fullBleed(192, "public/icons/maskable-192.png"),
  fullBleed(512, "public/icons/maskable-512.png"),
  round(64, "src/app/icon.png"),
  fullBleed(180, "src/app/apple-icon.png"),
]);
console.log("Icons written. Logo teal:", teal);
