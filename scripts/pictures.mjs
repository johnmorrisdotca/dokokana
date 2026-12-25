// Takes the README's pictures from the built demo: node scripts/pictures.mjs, while `node scripts/dev.mjs` serves it.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

mkdirSync("docs/images", { recursive: true });
const browser = await chromium.launch();
for (const [name, width, height] of [
  ["desk", 1100, 900],
  ["phone", 390, 844],
]) {
  for (const colorScheme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme });
    await page.goto(`http://127.0.0.1:${process.argv[2] ?? 9527}/`);
    await page.locator("#ours li").first().waitFor();
    await page.screenshot({ path: `docs/images/${name}-${colorScheme}.png` });
    await page.close();
  }
}
await browser.close();
