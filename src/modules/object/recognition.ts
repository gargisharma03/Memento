import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';
import type { SavedObject } from './storage';

let model: Promise<mobilenet.MobileNet> | null = null;

export function loadModel() {
  model ??= tf
    .ready()
    .then(() => mobilenet.load({ version: 2, alpha: 1.0 }))
    .catch((e) => {
      model = null; // allow retry
      throw e;
    });
  return model;
}

// Horizontal start of each half-width crop. Also used to give direction.
const REGIONS = { left: 0, ahead: 0.25, right: 0.5 } as const;
export type Direction = keyof typeof REGIONS;

function crop(video: HTMLVideoElement, start: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 224;
  const { videoWidth: w, videoHeight: h } = video;
  canvas.getContext('2d')!.drawImage(video, w * start, 0, w / 2, h, 0, 0, 224, 224);
  return canvas;
}

async function embed(canvas: HTMLCanvasElement): Promise<number[]> {
  const net = await loadModel();
  const t = tf.tidy(() => {
    const e = net.infer(canvas, true) as tf.Tensor;
    return e.div(e.norm()); // unit length, so dot product = cosine similarity
  });
  const data = Array.from(await t.data());
  t.dispose();
  return data;
}

/** One training photo from the centre of the frame. */
export async function capture(video: HTMLVideoElement) {
  const canvas = crop(video, REGIONS.ahead);
  return { embedding: await embed(canvas), thumbnail: canvas.toDataURL('image/jpeg', 0.7) };
}

const dot = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0);

export const THRESHOLD = 0.72; // raise if false matches, lower if missed
const MARGIN = 0.04; // best object must beat the runner-up by this

export interface Match {
  name: string;
  direction: Direction;
  score: number;
}

export async function recognise(
  video: HTMLVideoElement,
  objects: SavedObject[],
): Promise<Match | null> {
  const regions = Object.keys(REGIONS) as Direction[];
  const vectors: number[][] = [];
  for (const r of regions) vectors.push(await embed(crop(video, REGIONS[r])));

  const ranked = objects
    .map((o) => {
      const scores = vectors.map((v) => Math.max(...o.embeddings.map((e) => dot(v, e))));
      let i = scores.indexOf(Math.max(...scores));
      if (scores[i] - scores[1] < 0.02) i = 1; // near tie: call it ahead
      return { name: o.name, direction: regions[i], score: Math.max(...scores) };
    })
    .sort((a, b) => b.score - a.score);

  const [best, second] = ranked;
  if (!best || best.score < THRESHOLD) return null;
  if (second && best.score - second.score < MARGIN) return null;
  return best;
}
