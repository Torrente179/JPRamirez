// Draws the pictures in public/images/ride/ from the 3D ride on Home. Visitors
// who turn motion off, or whose browser has no WebGL, get these instead. Run it
// again after changing the scene, a sign or the stops. Needs the site running
// and Playwright with Chromium.
//
// Usage: node scripts/ride-stills.mjs <path-to-playwright-package> [site-address]
//   e.g. node scripts/ride-stills.mjs node_modules/playwright http://localhost:3000
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = await import(pathToFileURL(path.join(path.resolve(process.argv[2]), "index.mjs")).href);
const site = process.argv[3] ?? "http://localhost:3000";
const out = path.join(here, "..", "public", "images", "ride");
fs.mkdirSync(out, { recursive: true });

const STOPS = ["start", "hostinger", "digitalocean", "memberdev", "projects", "malaga"];
const SHAPES = [
  { suffix: "", width: 1600, height: 900 },
  { suffix: "-tall", width: 780, height: 1500 },
];

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
await Promise.all(
  SHAPES.map(async ({ suffix, width, height }) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(site);
    // nothing but the scene, and no nav or shading on top of it
    await page.addStyleTag({
      content: `body *:not(:has(.ride)):not(.ride, .ride-stage, .ride-canvas) { visibility: hidden !important }
        .ride::before, .ride::after, .ride-stage::after { display: none !important }`,
    });
    await page.locator("[data-ride]").scrollIntoViewIfNeeded();
    await page.waitForSelector("[data-ride][data-ready]", { state: "attached", timeout: 20_000 });
    for (const [i, id] of STOPS.entries()) {
      await page.evaluate((n) => {
        const stop = document.querySelectorAll("[data-stop]")[n];
        const line = innerHeight * 0.85;
        const text = stop.querySelector(".ride-text").offsetHeight;
        const box = stop.getBoundingClientRect();
        scrollBy({ top: (box.top + text + box.bottom) / 2 - line, behavior: "instant" });
      }, i);
      await page.waitForTimeout(3500); // the bike catches up with the scroll
      const file = path.join(out, `${id}${suffix}.webp`);
      await sharp(await page.screenshot()).webp({ quality: 74, smartSubsample: true }).toFile(file);
      console.log(path.basename(file), fs.statSync(file).size, "bytes");
    }
    await page.close();
  }),
);
await browser.close();
