import { palettesFrom } from "./photo-palettes";

self.onmessage = ({ data }: MessageEvent<number[]>) => self.postMessage(palettesFrom(data));
