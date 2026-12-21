export async function startCamera(
  videoEl: HTMLVideoElement,
  facingMode: "environment" | "user" = "environment"
): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Camera access is not supported in this browser.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: facingMode } },
    audio: false,
  });

  videoEl.srcObject = stream;
  await videoEl.play();
  return stream;
}

export function stopCamera(stream: MediaStream | null): void {
  if (!stream) return;
  stream.getTracks().forEach((track) => track.stop());
}

export function captureFrame(videoEl: HTMLVideoElement): HTMLCanvasElement {
  const width = videoEl.videoWidth;
  const height = videoEl.videoHeight;

  if (!width || !height) {
    throw new Error("Camera frame is not ready yet.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create canvas context.");
  }

  ctx.drawImage(videoEl, 0, 0, width, height);
  return canvas;
}