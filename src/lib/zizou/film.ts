import type { SceneMedia, ZizouStory } from "./types";

const width = 1280;
const height = 720;
const introSeconds = 2.4;
const outroSeconds = 1.9;
let filmFont = "system-ui";

export function filmFormat() {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  return ["video/mp4;codecs=avc1,mp4a", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/mp4", "video/webm"]
    .find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, zoom: number, shift: number) {
  const factor = Math.max(width / image.width, height / image.height) * zoom;
  const w = image.width * factor;
  const h = image.height * factor;
  ctx.drawImage(image, (width - w) / 2 + shift * Math.max(0, (w - width) / 2), (height - h) / 2, w, h);
}

function shade(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, height * .38, 0, height);
  gradient.addColorStop(0, "transparent");
  gradient.addColorStop(1, "rgba(8, 13, 38, .94)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, maxWidth = width - 160) {
  ctx.font = `700 ${size}px ${filmFont}, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.direction = "rtl";
  ctx.fillText(text, x, y, maxWidth);
}

export async function renderFilm(story: ZizouStory, media: SceneMedia[], progress: (percent: number) => void, signal: AbortSignal) {
  const type = filmFormat();
  if (!type || !media.every((scene) => scene.image && scene.audio)) throw new Error("film-unavailable");
  const audio = new AudioContext();
  let stream: MediaStream | undefined;
  let frame = 0;
  try {
    await audio.resume();
    const destination = audio.createMediaStreamDestination();
    const scenes = await Promise.all(media.map(async (scene) => {
      const [image, voice] = await Promise.all([
        loadImage(scene.image!),
        fetch(scene.audio!, { signal }).then((response) => response.arrayBuffer()).then((data) => audio.decodeAudioData(data)),
      ]);
      return { image, voice };
    }));
    signal.throwIfAborted();
    const markers = [introSeconds];
    for (const { voice } of scenes) markers.push(markers.at(-1)! + voice.duration + .55);
    const total = markers.at(-1)! + outroSeconds;
    filmFont = getComputedStyle(document.documentElement).getPropertyValue("--font-platform").trim() || "system-ui";
    try {
      await document.fonts.load(`700 38px ${filmFont}`, "أبجد");
    } catch {
      filmFont = "system-ui";
    }
    signal.throwIfAborted();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas-unavailable");
    stream = canvas.captureStream(30);
    destination.stream.getAudioTracks().forEach((track) => stream!.addTrack(track));
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 112_000 });
    const chunks: Blob[] = [];
    const finished = new Promise<Blob>((resolve, reject) => {
      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onerror = () => reject(new Error("recording-failed"));
      recorder.onstop = () => {
        if (signal.aborted) reject(signal.reason);
        else if (!chunks.length) reject(new Error("recording-empty"));
        else resolve(new Blob(chunks, { type: recorder.mimeType }));
      };
    });
    const startAt = audio.currentTime + .15;
    const abort = () => { if (recorder.state !== "inactive") recorder.stop(); };
    const draw = () => {
      const time = Math.max(0, audio.currentTime - startAt);
      const current = markers.findIndex((mark, index) => index < scenes.length && time >= mark && time < markers[index + 1]);
      const ending = time >= markers.at(-1)!;
      const index = current >= 0 ? current : ending ? scenes.length - 1 : 0;
      const local = current >= 0 ? (time - markers[index]) / (markers[index + 1] - markers[index]) : 0;
      drawCover(ctx, scenes[index].image, 1.05 + local * .13, (index % 2 ? -1 : 1) * (local - .5));
      if (current >= 0 && index > 0 && local < .12) {
        ctx.globalAlpha = 1 - local / .12;
        drawCover(ctx, scenes[index - 1].image, 1.18, index % 2 ? .5 : -.5);
        ctx.globalAlpha = 1;
      }
      shade(ctx);
      if (current >= 0) {
        label(ctx, story.scenes[index].title, width / 2, height - 72, 38, "#fff8f0");
      } else {
        ctx.fillStyle = "rgba(10, 16, 40, .43)";
        ctx.fillRect(0, 0, width, height);
        label(ctx, ending ? "النهاية" : "استوديو زيزو", width / 2, ending ? 337 : 295, 28, "#FFDB8B");
        label(ctx, ending ? (story.attribution ? `عن قصة لـ ${story.attribution.author}` : "حكاية من عالم زيزو") : story.title, width / 2, 390, ending ? 37 : 74, "#fff8f0");
      }
      progress(Math.min(100, Math.floor(time / total * 100)));
      if (time >= total) abort();
      else frame = requestAnimationFrame(draw);
    };
    const recordingStarted = audio.currentTime;
    recorder.start(1_000);
    try {
      signal.addEventListener("abort", abort, { once: true });
      scenes.forEach(({ voice }, index) => {
        const source = audio.createBufferSource();
        source.buffer = voice;
        source.connect(destination);
        source.start(startAt + markers[index] + .2);
      });
      draw();
      const blob = await finished;
      if (!blob.type.startsWith("video/webm")) return blob;
      const { default: fixWebmDuration } = await import("fix-webm-duration");
      signal.throwIfAborted();
      return await fixWebmDuration(blob, (audio.currentTime - recordingStarted) * 1_000, { logger: false });
    } finally {
      signal.removeEventListener("abort", abort);
      abort();
    }
  } finally {
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((track) => track.stop());
    await audio.close();
  }
}
