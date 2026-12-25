import { expect, type Page, test } from "@playwright/test";
import { build } from "esbuild";

let script = "";
test.beforeAll(async () => {
  const made = await build({
    entryPoints: ["e2e/fixture/box.ts"],
    bundle: true,
    write: false,
    format: "iife",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  script = made.outputFiles[0]?.text as string;
});

const many = (n: number) => Array.from({ length: n }, (_, i) => `田中 ${String(i).padStart(3, "0")}`);

async function start(page: Page, items: string[], options: { shadow?: boolean; inputId?: string } = {}) {
  await page.setContent("<!doctype html><meta charset=utf-8><body></body>");
  await page.addScriptTag({ content: script });
  await page.evaluate(([list, more]) => window.start(list as string[], more as object), [items, options] as const);
  return { box: page.getByRole("combobox"), options: page.getByRole("option") };
}

/** Whether Escape was taken from whatever stands around the box. */
const escapeTaken = (box: ReturnType<Page["getByRole"]>) =>
  box.evaluate((input) => !input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));

test("leaves Escape alone when there is nothing to close or clear", async ({ page }) => {
  const { box } = await start(page, many(3));
  await box.focus();
  expect(await escapeTaken(box)).toBe(false);
  await box.fill("田中");
  expect(await escapeTaken(box)).toBe(true);
  await expect(box).toHaveAttribute("aria-expanded", "false");
  expect(await escapeTaken(box)).toBe(true);
  await expect(box).toHaveValue("");
  expect(await escapeTaken(box)).toBe(false);
});

test("says how many matched, not how many are listed", async ({ page }) => {
  const { box, options } = await start(page, many(500));
  await box.fill("田中");
  await expect(options).toHaveCount(10);
  await expect(page.getByRole("status")).toHaveText("500 matches");
});

test("keeps the highlight on the same item when the list changes", async ({ page }) => {
  const { box } = await start(page, ["田中 二", "田中 三"]);
  await box.fill("田中");
  await box.press("ArrowDown");
  await page.evaluate(() => window.setItems(["田中 一", "田中 二", "田中 三"]));
  await expect(page.getByRole("option", { selected: true })).toHaveText("田中 二");
  await page.evaluate(() => window.setItems(["田中 一", "田中 三"]));
  await expect(page.getByRole("option", { selected: true })).toHaveCount(0);
});

for (const shadow of [false, true]) {
  test(`scrolls to the highlighted row ${shadow ? "inside a shadow root" : "on opening"}`, async ({ page }) => {
    const { box, options } = await start(page, many(8), { shadow });
    await box.fill("田中");
    await box.press("Escape");
    await box.press("ArrowUp");
    await expect(options.last()).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => page.getByRole("listbox").evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
  });
}

test("keeps an id given for the box, with its label", async ({ page }) => {
  const { box } = await start(page, many(1), { inputId: "player" });
  await expect(box).toHaveAttribute("id", "player");
  await expect(page.getByLabel("Name").first()).toHaveAttribute("id", "player");
});
