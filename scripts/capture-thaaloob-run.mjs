/**
 * Renders the card art for «ثعلوب وصائد الكنوز» from the game's own 3D
 * engine: the Games World cover and one image per world for the world map.
 *
 *   npm run dev            # in another terminal
 *   node scripts/capture-thaaloob-run.mjs [http://localhost:3000]
 *
 * Writes WebP files to public/assets/thaloob/run/. Uses the autopilot so
 * Thaloob is mid-run (or mid-jump for the cover) when the frame is taken.
 */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const base = process.argv[2] ?? "http://localhost:3000";
const out = new URL("../public/assets/thaloob/run/", import.meta.url);

const only = process.env.ONLY?.split(",");
const shots = [
  { file: "cover.webp", w: 1280, h: 720, when: "cover" },
  { file: "world-forest.webp", level: "forest-7", w: 960, h: 600, when: "near" },
  { file: "world-desert.webp", level: "desert-6", w: 960, h: 600, when: "near" },
  { file: "world-village.webp", level: "village-4", w: 960, h: 600, when: "near" },
  { file: "world-crystal.webp", level: "crystal-3", w: 960, h: 600, when: "near" },
  { file: "world-sky.webp", level: "sky-3", w: 960, h: 600, when: "near" },
];

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const s of shots.filter((x) => !only || only.includes(x.file))) {
  const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
  if (s.when === "cover") {
    // Thaloob celebrating in the forest, facing us (menu showcase with a victory hop).
    await page.goto(`${base}/games/thaaloob-run?capture=cover&q=high`, { waitUntil: "load" });
    await page.waitForFunction(() => !!window.__thaaloob, null, { timeout: 60000 });
    await page.waitForTimeout(5000);
    let best = null;
    for (let i = 0; i < 40 && !best; i++) {
      best = await page.evaluate(() => {
        const t = window.__thaaloob.engine.thaloob;
        // Take the frame near the top of a hop.
        const body = t.root.children[0];
        return body.position.y > 0.25 ? window.__thaaloob.engine.snapshot("image/webp", 0.9) : null;
      });
      if (!best) await page.waitForTimeout(25);
    }
    best ??= await page.evaluate(() => window.__thaaloob.engine.snapshot("image/webp", 0.9));
    writeFileSync(new URL(s.file, out), Buffer.from(best.split(",")[1], "base64"));
    console.log("wrote", s.file);
    await page.close();
    continue;
  }
  await page.goto(`${base}/games/thaaloob-run?capture=1&q=high&maxdt=0.5&autopilot&diff=adventurer&play=${s.level}`, { waitUntil: "load" });
  await page.waitForTimeout(4000);
  let data = null;
  for (let i = 0; i < 3000 && !data; i++) {
    data = await page.evaluate((when) => {
      const t = window.__thaaloob;
      const sim = t?.sim();
      if (!sim) return null;
      // Run fast to the interesting part, then slow down so the frame can be caught.
      let slow = sim.s > 40;
      if (when === "jump" && sim.s > 30) {
        // Steer into the next low obstacle (in a lane that is safe to enter) and hop over it.
        t.engine.autopilot = false;
        const target = sim.track.obstacles.find((o) => o.role === "low" && o.s > sim.s + 2 && sim.track.rows[o.row].cells.every((c) => c !== "block"));
        if (target) {
          if (sim.s > target.s - 20) {
            while (sim.lane < target.lane) sim.input("right");
            while (sim.lane > target.lane) sim.input("left");
          }
          const dist = target.s - (sim.s + 0.3);
          if (sim.grounded && dist < sim.speed * 0.2 && dist > 0) sim.input("jump");
          slow = dist < 8;
        }
      }
      t.engine.maxDt = slow ? 0.03 : 0.5;
      if (sim.s < 45) return null;
      const ahead = sim.track.obstacles.find((o) => (when === "jump" ? o.role === "low" && o.s > sim.s - 1.5 && o.s < sim.s + 2.5 : o.s > sim.s + 9 && o.s < sim.s + 15));
      const ok = when === "jump" ? sim.y > 0.9 && ahead : ahead && sim.grounded && !sim.sliding;
      return ok ? t.engine.snapshot("image/webp", 0.88) : null;
    }, s.when);
    if (!data) await page.waitForTimeout(20);
  }
  if (!data) throw new Error(`no frame for ${s.file}`);
  writeFileSync(new URL(s.file, out), Buffer.from(data.split(",")[1], "base64"));
  console.log("wrote", s.file);
  await page.close();
}
await browser.close();
