import { photoHue } from "./photo-hue";

const LONGEST = 1080;
/** Under the 1 MB a Server Action accepts, with room for the rest of the form. */
const MAX_BYTES = 900_000;

function drawn(image: ImageBitmap, longest: number) {
  const scale = Math.min(1, longest / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d")!;
  // See-through pictures get a white background: JPEG has no transparency.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}
const hueIn = ({ canvas, context }: ReturnType<typeof drawn>) => photoHue(context.getImageData(0, 0, canvas.width, canvas.height).data);

/** The main colour of a picture we already have. */
export async function hueOf(file: Blob) {
  const image = await createImageBitmap(file);
  try { return hueIn(drawn(image, 64)); } finally { image.close(); }
}

/**
 * Makes a phone photo small enough to send, in the browser. Redrawing it also leaves out everything hidden in the
 * file, such as where it was taken. Throws if the browser can't open it.
 */
export async function shrinkPhoto(file: Blob): Promise<{ file: Blob; hue: number | null }> {
  const image = await createImageBitmap(file);
  const draw = (longest: number) => drawn(image, longest);
  try {
    const hue = hueIn(draw(64));
    const { canvas } = draw(LONGEST);
    for (const quality of [0.86, 0.7, 0.5]) {
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (blob?.type === "image/jpeg" && blob.size <= MAX_BYTES) return { file: blob, hue };
    }
    throw new Error("too big");
  } finally {
    image.close();
  }
}
