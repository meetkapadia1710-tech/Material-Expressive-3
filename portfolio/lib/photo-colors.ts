import type { DynamicColorRecord } from "./dynamic-color-state";

/** What the picker found in a photo, for the card that shows it (components/shell/photo-colors.tsx). */
export interface PhotoColors { picture: string; palettes: DynamicColorRecord[] }

/** As many as Material's guide asks for. More of them only take longer. */
const SAMPLE_PIXELS = 128 * 128;
/** The card shows the photo 112px wide, on screens with up to three pixels for each of them. */
const PICTURE_PX = 336;

/** Works out the colors beside the page. In it, a slow phone would stand still for almost half a second. */
function palettesOf(pixels: number[]) {
  const worker = new Worker(new URL("./photo-palettes.worker.ts", import.meta.url), { type: "module" });
  return new Promise<DynamicColorRecord[]>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<DynamicColorRecord[]>) => resolve(data);
    worker.onerror = reject;
    worker.postMessage(pixels);
  }).finally(() => worker.terminate());
}

/** Reads a photo right here. It is neither sent anywhere nor kept: a small picture of it lives as long as the page. */
export async function readPhoto(photo: Blob): Promise<PhotoColors> {
  const image = await createImageBitmap(photo, { resizeWidth: PICTURE_PX, resizeQuality: "medium" });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true })!;

  const scale = Math.min(1, Math.sqrt(SAMPLE_PIXELS / (image.width * image.height)));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels: number[] = [];
  for (let at = 0; at < data.length; at += 4) if (data[at + 3] === 255) pixels.push((255 << 24 | data[at] << 16 | data[at + 1] << 8 | data[at + 2]) >>> 0);

  // The middle of it, as a square. What can be seen through stands on white.
  const side = Math.min(image.width, image.height);
  canvas.width = canvas.height = PICTURE_PX;
  context.fillStyle = "white";
  context.fillRect(0, 0, PICTURE_PX, PICTURE_PX);
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, PICTURE_PX, PICTURE_PX);
  image.close();

  return { picture: canvas.toDataURL("image/jpeg", .85), palettes: await palettesOf(pixels) };
}
