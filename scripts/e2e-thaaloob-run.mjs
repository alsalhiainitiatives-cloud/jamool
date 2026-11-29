/**
 * Browser test for «ثعلوب وصائد الكنوز» (real Chromium through Playwright).
 *
 *   npm run dev                                   # or npm start after a build
 *   node scripts/e2e-thaaloob-run.mjs [http://localhost:3000]
 *
 * Checks: the game loads with no errors; keyboard and touch swipes move
 * Thaloob; Escape and losing focus pause; a level can be finished and the
 * result is saved, survives a reload and shows on the Games World card;
 * rewards are not given twice; resizing to phone sizes keeps the HUD inside
 * the screen; the other games still open. Screenshots go to the folder in
 * SHOTS (default: none).
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const base = process.argv[2] ?? "http://localhost:3000";
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

let failed = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "ok  " : "FAIL"} ${msg}`);
  if (!cond) failed++;
};
const shot = async (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

/* ---------------------------------------------------------- desktop */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto(`${base}/games/thaaloob-run?q=low`, { waitUntil: "load" });
  await page.waitForFunction(() => !!window.__thaaloob, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  ok(await page.getByRole("heading", { name: /ثعلوب/ }).isVisible(), "title screen shows the game name");
  await shot(page, "01-title");

  // Start the first level from the big play button.
  await page.getByRole("button", { name: /العب/ }).first().click({ force: true });
  await page.getByRole("button", { name: /انطلق/ }).click({ force: true });
  await page.waitForFunction(() => window.__thaaloob.engine.running, null, { timeout: 15000 });
  await page.evaluate(() => (window.__thaaloob.engine.maxDt = 0.2));
  const lane0 = await page.evaluate(() => window.__thaaloob.sim().lane);
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(400);
  const lane1 = await page.evaluate(() => window.__thaaloob.sim().lane);
  ok(lane1 === lane0 - 1, `keyboard moves left (${lane0} -> ${lane1})`);
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  ok(await page.evaluate(() => window.__thaaloob.sim().jumps === 1), "space jumps");
  await shot(page, "02-run");

  // Escape pauses, the button resumes.
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  ok(await page.getByRole("dialog", { name: /متوقفة/ }).isVisible(), "Escape opens the pause menu");
  const sPaused = await page.evaluate(() => window.__thaaloob.sim().s);
  await page.waitForTimeout(600);
  ok((await page.evaluate(() => window.__thaaloob.sim().s)) === sPaused, "the run is frozen while paused");
  await shot(page, "03-pause");
  await page.getByRole("button", { name: /متابعة/ }).click({ force: true });
  await page.waitForTimeout(300);

  // Losing window focus pauses automatically.
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.waitForTimeout(300);
  ok(await page.getByRole("dialog", { name: /متوقفة/ }).isVisible(), "losing focus pauses the game");
  await page.getByRole("button", { name: /متابعة/ }).click({ force: true });

  // Let the autopilot finish the level quickly.
  await page.evaluate(() => {
    window.__thaaloob.engine.autopilot = true;
    window.__thaaloob.engine.maxDt = 0.5;
  });
  await page.waitForFunction(() => document.querySelector(".ta-results"), null, { timeout: 240000 });
  await page.waitForTimeout(2500);
  const stars = await page.evaluate(() => JSON.parse(localStorage.getItem("jamool.thaaloob-run.v1")).levels["forest-1"].stars);
  ok(stars >= 1, `level saved with ${stars} star(s)`);
  ok(await page.getByText(/مغامرة رائعة|أحسنت|فخور|رحلة/).first().isVisible(), "a positive celebration message is shown");
  await shot(page, "04-results");
  const wallet1 = await page.evaluate(() => JSON.parse(localStorage.getItem("jamool.thaaloob-run.v1")).wallet);
  const platform = await page.evaluate(() => JSON.parse(localStorage.getItem("jamool.progress.v1") ?? "{}").done?.["thaaloob-run:forest-1"]);
  ok(platform >= 1, "the level counts once in Jamool's shared stars");

  // Replay: the star bonus is not given again.
  await page.getByRole("button", { name: /العب مرة أخرى/ }).click({ force: true });
  await page.waitForFunction(() => window.__thaaloob.engine.running || document.querySelector(".ta-count"), null, { timeout: 15000 });
  await page.waitForFunction(() => document.querySelector(".ta-results"), null, { timeout: 240000 });
  await page.waitForTimeout(2500);
  const save2 = await page.evaluate(() => JSON.parse(localStorage.getItem("jamool.thaaloob-run.v1")));
  const coins2 = await page.evaluate(() => window.__thaaloob.sim().coins);
  ok(save2.wallet === wallet1 + coins2, `replay adds only collected coins (no repeated star bonus): ${wallet1} + ${coins2} = ${save2.wallet}`);

  // Reload keeps progress; level 2 is now open.
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => !!window.__thaaloob, null, { timeout: 60000 });
  await page.getByRole("button", { name: /خريطة المغامرة/ }).click({ force: true });
  await page.getByRole("button", { name: /الغابة السحرية/ }).click({ force: true });
  ok(await page.getByRole("button", { name: /المرحلة ٢:/ }).isEnabled(), "after a reload, level 2 is unlocked");
  await shot(page, "05-levels-after-reload");

  // Games World card shows the progress and opens the game.
  await page.goto(`${base}/games`, { waitUntil: "load" });
  const card = page.locator('a[href="/games/thaaloob-run"]');
  await card.waitFor({ state: "visible", timeout: 30000 }).catch(() => {});
  ok(await card.isVisible(), "the game card is in the Games World");
  ok(await card.getByText(/تابع|العب/).isVisible(), "the card has a clear play button");
  ok((await card.textContent()).includes("★"), "the card shows star progress");
  await shot(page, "06-games-world");

  for (const path of ["/games/math-tug", "/games/treasure", "/games/treasure/1", "/thaloob"]) {
    const res = await page.goto(base + path, { waitUntil: "load" });
    ok(res.ok(), `${path} still opens (${res.status()})`);
  }
  const real = errors.filter((e) => !/GL Driver|GPU stall|Largest Contentful Paint|favicon/.test(e));
  ok(real.length === 0, `no page errors${real.length ? ": " + real.slice(0, 3).join(" | ") : ""}`);
  await ctx.close();
}

/* ----------------------------------------------------------- phone */
{
  const ctx = await browser.newContext({ ...devices["Pixel 7"] });
  const page = await ctx.newPage();
  await page.goto(`${base}/games/thaaloob-run?q=low&play=forest-2&diff=adventurer`, { waitUntil: "load" });
  await page.waitForFunction(() => window.__thaaloob?.engine.running, null, { timeout: 60000 });
  const box = await page.locator(".ta-root").boundingBox();
  const swipe = async (dx, dy) => {
    const x = box.width / 2;
    const y = box.height * 0.6;
    await page.touchscreen.tap(x, y).catch(() => {});
    await page.dispatchEvent(".ta-root", "pointerdown", { pointerId: 7, clientX: x, clientY: y, pointerType: "touch", isPrimary: true });
    await page.dispatchEvent(".ta-root", "pointermove", { pointerId: 7, clientX: x + dx, clientY: y + dy, pointerType: "touch", isPrimary: true });
    await page.dispatchEvent(".ta-root", "pointerup", { pointerId: 7, clientX: x + dx, clientY: y + dy, pointerType: "touch", isPrimary: true });
  };
  const before = await page.evaluate(() => window.__thaaloob.sim().lane);
  await swipe(90, 0);
  await page.waitForTimeout(200);
  ok((await page.evaluate(() => window.__thaaloob.sim().lane)) === before + 1, "swipe right changes lane on a phone");
  await swipe(0, -90);
  await page.waitForTimeout(120);
  ok(await page.evaluate(() => window.__thaaloob.sim().jumps >= 1), "swipe up jumps");
  await swipe(0, 90);
  await page.waitForTimeout(120);
  ok(await page.evaluate(() => window.__thaaloob.sim().slides >= 1), "swipe down slides");
  const scrollY = await page.evaluate(() => window.scrollY);
  ok(scrollY === 0, "swiping does not scroll the page");
  // HUD fits the screen in portrait and landscape.
  for (const vp of [{ width: 412, height: 915 }, { width: 915, height: 412 }, { width: 360, height: 640 }]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(500);
    const over = await page.evaluate(() => [...document.querySelectorAll(".ta-hud *")].some((el) => { const r = el.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1); }));
    ok(!over, `HUD stays on screen at ${vp.width}×${vp.height}`);
    await shot(page, `07-phone-${vp.width}x${vp.height}`);
  }
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : "\nall browser checks passed");
process.exit(failed ? 1 : 0);
