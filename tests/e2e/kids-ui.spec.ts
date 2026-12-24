import { expect, test } from "@playwright/test";

const previewUrl = "/ui-library";

test("preview page shows every showcase", async ({ page }) => {
  await page.goto(previewUrl);
  await expect(page.getByRole("heading", { level: 1, name: "NEWTOZ Kids UI Component Library" })).toBeVisible();
  for (const name of ["Buttons", "Cards", "Age-band navigation", "Responsive examples"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
});

test("buttons respond to taps and disabled buttons do not", async ({ page }) => {
  await page.goto(previewUrl);
  const status = page.getByRole("status");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(status).toContainText("Secondary: Back");

  const disabled = page.getByRole("button", { name: "Eraser (disabled)" });
  await expect(disabled).toBeDisabled();

  const buttons = page.getByRole("region", { name: "Buttons" });
  const playToggle = buttons.getByRole("button", { name: "Play", exact: true }).and(page.locator("[aria-pressed]"));
  await playToggle.click();
  await expect(buttons.getByRole("button", { name: "Pause", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("section cards select one at a time", async ({ page }) => {
  await page.goto(previewUrl);
  const sections = page.getByRole("list", { name: "Sections", exact: true });
  const read = sections.getByRole("button", { name: "Read" });
  const play = sections.getByRole("button", { name: "Play" });
  await expect(read).toHaveAttribute("aria-pressed", "true");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect(read).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("status")).toContainText("Card: Play");
});

test("age-band navigation works with the keyboard", async ({ page }) => {
  await page.goto(previewUrl);
  const group = page.getByRole("radiogroup", { name: "Choose your age", exact: true });
  const selected = group.getByRole("radio", { checked: true });
  await expect(selected).toHaveAccessibleName("Ages 3 to 5");

  // Only the selected band is in the tab order (roving tab stop).
  await expect(group.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);

  await selected.focus();
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { name: "Ages 6 to 8" })).toBeChecked();
  await expect(group.getByRole("radio", { name: "Ages 6 to 8" })).toBeFocused();

  await page.keyboard.press("ArrowRight"); // wraps around
  await expect(group.getByRole("radio", { name: "Ages 2 to 3" })).toBeChecked();

  await page.keyboard.press("End");
  await expect(group.getByRole("radio", { name: "Ages 6 to 8" })).toBeChecked();

  await group.getByRole("radio", { name: "Ages 2 to 3" }).click();
  await expect(group.getByRole("radio", { name: "Ages 2 to 3" })).toBeChecked();
});

test("sound can be muted and the choice is remembered", async ({ page }) => {
  await page.goto(previewUrl);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Turn sound off" }).click();
  await expect(header.getByRole("button", { name: "Turn sound on" })).toHaveAttribute("aria-pressed", "false");
  await expect(header.getByRole("button", { name: "Hear it again" })).toBeDisabled();
  await page.reload();
  await expect(header.getByRole("button", { name: "Turn sound on" })).toBeVisible();
  await header.getByRole("button", { name: "Turn sound on" }).click();
  await expect(header.getByRole("button", { name: "Turn sound off" })).toHaveAttribute("aria-pressed", "true");
});

test("sound can be muted when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    });
  });
  await page.goto(previewUrl);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Turn sound off" }).click();
  await expect(header.getByRole("button", { name: "Turn sound on" })).toHaveAttribute("aria-pressed", "false");
  await expect(header.getByRole("button", { name: "Hear it again" })).toBeDisabled();
  await header.getByRole("button", { name: "Turn sound on" }).click();
  await expect(header.getByRole("button", { name: "Turn sound off" })).toHaveAttribute("aria-pressed", "true");
});

for (const viewport of [
  { name: "phone", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 900 },
]) {
  test(`${viewport.name}: no sideways scrolling and 76px touch targets`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(previewUrl);
    const result = await page.evaluate(() => {
      const tooSmall = [...document.querySelectorAll("main button, main [role=radio], header button")]
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width > 0 && (rect.width < 75.5 || rect.height < 75.5))
        .map(({ el }) => el.getAttribute("aria-label") || el.textContent);
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        tooSmall,
      };
    });
    expect(result.scrollWidth).toBeLessThanOrEqual(result.clientWidth);
    expect(result.tooSmall).toEqual([]);
  });
}

test("press movement is removed when reduced motion is requested", async ({ page }) => {
  const pressedSample = page
    .getByRole("region", { name: "Buttons" })
    .locator('button[data-preview-state="pressed"]')
    .first();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(previewUrl);
  expect(await pressedSample.evaluate((el) => getComputedStyle(el).translate)).not.toBe("none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await pressedSample.evaluate((el) => getComputedStyle(el).translate)).toBe("none");
});
