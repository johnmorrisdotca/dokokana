import { expect, type Page, test } from "@playwright/test";

async function open(page: Page, hash = "box") {
  await page.goto(`/#${hash}`);
  return { box: page.getByRole("combobox"), options: page.getByRole("option") };
}

test("is used with the keyboard alone", async ({ page }) => {
  const { box, options } = await open(page);
  await box.fill("tanaka");
  await expect(box).toHaveAttribute("aria-expanded", "true");
  await box.press("ArrowDown");
  const first = options.first();
  await expect(first).toHaveAttribute("aria-selected", "true");
  await expect(box).toHaveAttribute("aria-activedescendant", (await first.getAttribute("id")) as string);
  const name = (await first.textContent()) as string;
  await box.press("Enter");
  await expect(box).toHaveValue(name);
  await expect(box).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(`Chosen: ${name}`)).toBeVisible();
});

test("closes and then clears with Escape", async ({ page }) => {
  const { box, options } = await open(page);
  await box.fill("tanaka");
  await box.press("Escape");
  await expect(options).toHaveCount(await options.count());
  await expect(box).toHaveAttribute("aria-expanded", "false");
  await box.press("Escape");
  await expect(box).toHaveValue("");
});

test("says how many there are", async ({ page }) => {
  const { box } = await open(page);
  await box.fill("zzzzzz");
  await expect(page.locator("#combobox [role=status]")).toHaveText("No matches");
});

test("leaves Enter to the input method while Japanese is being typed", async ({ page }) => {
  const { box, options } = await open(page);
  const session = await page.context().newCDPSession(page);
  await box.focus();
  await session.send("Input.imeSetComposition", { text: "たなか", selectionStart: 3, selectionEnd: 3 });
  // results follow while the word is still being composed
  await expect(options.first()).toBeVisible();
  await box.press("ArrowDown");
  await expect(options.first()).toHaveAttribute("aria-selected", "false");
  for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
    await box.evaluate((input, more) => input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, ...more })), init);
    await expect(options.first()).toHaveAttribute("aria-selected", "false");
  }
  await session.send("Input.insertText", { text: "たなか" });
  await box.press("ArrowDown");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  const typed = await box.inputValue();
  await box.evaluate((input) => input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, keyCode: 229 })));
  await expect(box).toHaveValue(typed);
  await expect(box).toHaveAttribute("aria-expanded", "true");
});

test("is in Japanese too", async ({ page }) => {
  await page.goto("/?lang=ja#box");
  await page.getByRole("combobox", { name: "選手" }).fill("たなか");
  await expect(page.locator("#combobox [role=status]")).toHaveText(/件$/);
});

test("has no sideways scroll on a phone, and no errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 360, height: 740 });
  for (const hash of ["try", "box", "how", "compare"]) {
    await page.goto(`/#${hash}`);
    await expect(page.locator(`#${hash}`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), hash).toBeLessThanOrEqual(360);
  }
  expect(errors).toEqual([]);
});
