import { createWorker, PSM, type Worker } from "tesseract.js";

let workerPromise: Promise<Worker> | null = null;

async function getOcrWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = createWorker("eng")
      .then(async (worker) => {
        await worker.setParameters({
          tessedit_pageseg_mode: PSM.SPARSE_TEXT,
          tessedit_char_whitelist:
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 /-",
        });
        return worker;
      })
      .catch((err) => {
        workerPromise = null;
        throw err;
      });
  }
  return workerPromise;
}

export function preprocessForOcr(
  sourceCanvas: HTMLCanvasElement
): HTMLCanvasElement {
  const cropW = Math.round(sourceCanvas.width * 0.8);
  const cropH = Math.round(sourceCanvas.height * 0.5);
  const cropX = Math.round((sourceCanvas.width - cropW) / 2);
  const cropY = Math.round((sourceCanvas.height - cropH) / 2);

  const output = document.createElement("canvas");
  output.width = cropW;
  output.height = cropH;

  const ctx = output.getContext("2d");
  if (!ctx) return sourceCanvas;

  ctx.drawImage(sourceCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  // Grayscale with a mild contrast bump (avoids turning shadows into harsh blobs)
  const imageData = ctx.getImageData(0, 0, cropW, cropH);
  const data = imageData.data;
  const contrast = 1.2;

  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const adjusted = Math.min(255, Math.max(0, (gray - 128) * contrast + 128));
    data[i] = adjusted;
    data[i + 1] = adjusted;
    data[i + 2] = adjusted;
  }

  ctx.putImageData(imageData, 0, 0);
  return output;
}

function cleanOcrText(raw: string): string {
  return raw
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9]{2,}/.test(token))
    .join(" ")
    .trim();
}

export async function extractTextFromCanvas(
  canvas: HTMLCanvasElement
): Promise<string> {
  const processed = preprocessForOcr(canvas);
  const worker = await getOcrWorker();
  const {
    data: { text },
  } = await worker.recognize(processed);
  return cleanOcrText(text);
}

export async function terminateOcrWorker(): Promise<void> {
  if (!workerPromise) return;
  const worker = await workerPromise;
  workerPromise = null;
  await worker.terminate();
}