"use client";

import { PDFDocument } from "pdf-lib";
import type { PageLayout } from "@/components/zizou/LookPicker";
import type { SceneMedia, ZizouStory } from "./types";

const width = 1748;
const height = 2480;
const margin = 158;
const paper = "#fff7e7";
const ink = "#2b2548";
const gold = "#b28444";
const a5: [number, number] = [419.53, 595.28];

function imageFrom(src: string) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  return image.decode().then(() => image);
}

function fitArt(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.min(w / image.width, h / image.height);
  const dw = image.width * scale, dh = image.height * scale;
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function linesFor(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const extended = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(extended).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = extended;
    }
    if (line) lines.push(line);
  }
  return lines;
}

function write(ctx: CanvasRenderingContext2D, family: string, text: string, x: number, y: number, maxWidth: number,
  available: number, size: number, weight: number, align: CanvasTextAlign = "right") {
  ctx.direction = "rtl";
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillStyle = ink;
  let lines: string[] = [];
  let spacing = 0;
  for (; size >= 16; size -= 3) {
    ctx.font = `${weight} ${size}px ${family}`;
    lines = linesFor(ctx, text, maxWidth);
    spacing = size * 1.56;
    if (lines.length * spacing <= available) break;
  }
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * spacing, maxWidth));
}

function canvasJpeg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PDF page")), "image/jpeg", .94));
}

export async function makeBookPdf(story: ZizouStory, media: SceneMedia[], layout: PageLayout) {
  const doc = await PDFDocument.create();
  doc.setTitle(story.title);
  doc.setCreator("Jamool · Zizou");
  doc.setLanguage("ar");
  const platformFont = getComputedStyle(document.documentElement).getPropertyValue("--font-thmanyah").trim();
  const font = [platformFont, '"Amiri"', "sans-serif"].filter(Boolean).join(", ");
  await Promise.allSettled([document.fonts.load(`700 64px ${font}`, "حكاية"), document.fonts.load(`400 48px ${font}`, "حكاية")]);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("PDF canvas");

  const sheet = () => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 58, width - 116, height - 116);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(77, 77, width - 154, height - 154);
  };

  const add = async (pageNumber?: number) => {
    if (pageNumber) {
      write(ctx, font, pageNumber.toLocaleString("ar-SA"), width / 2, height - 132, 250, 80, 38, 500, "center");
    }
    const jpeg = await doc.embedJpg(await (await canvasJpeg(canvas)).arrayBuffer());
    doc.addPage(a5).drawImage(jpeg, { x: 0, y: 0, width: a5[0], height: a5[1] });
  };

  const coverSrc = media[0]?.image;
  if (!coverSrc) throw new Error("PDF cover missing");
  const cover = await imageFrom(coverSrc);
  sheet();
  write(ctx, font, "حكايات جمّول · عالم زيزو", width / 2, 205, width - 2 * margin, 120, 47, 700, "center");
  write(ctx, font, story.title, width / 2, 380, width - 2 * margin, 500, 124, 800, "center");
  fitArt(ctx, cover, margin, 890, width - 2 * margin, 1115);
  if (story.attribution) {
    write(ctx, font, `عن «${story.attribution.title}» بقلم ${story.attribution.author}`, width / 2, 2090, width - 2 * margin, 185, 47, 500, "center");
  }
  await add();

  let page = 1;
  for (const [index, scene] of story.scenes.entries()) {
    const src = media[index]?.image;
    if (!src) throw new Error("PDF scene missing");
    const image = index === 0 ? cover : await imageFrom(src);
    sheet();
    fitArt(ctx, image, margin, layout === "single" ? 165 : 365, width - 2 * margin, layout === "single" ? 950 : 1635);
    if (layout === "spread") { await add(page++); sheet(); }
    const titleY = layout === "single" ? 1180 : 360;
    const textY = layout === "single" ? 1420 : 735;
    write(ctx, font, scene.title, width - margin, titleY, width - 2 * margin, 220, 79, 700);
    write(ctx, font, scene.text, width - margin, textY, width - 2 * margin, height - textY - 230, 68, 400);
    await add(page++);
  }
  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
