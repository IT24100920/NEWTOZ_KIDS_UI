import { expect, test, type Page } from "@playwright/test";

const tozy = (page: Page) => page.getByRole("button", { name: "Tap Tozy to hear what Tozy says" });
const mascot = (page: Page) => tozy(page).locator("[data-tozy-mood]");
const animation = (page: Page) =>
  mascot(page).evaluate((el) => {
    const style = getComputedStyle(el);
    return { name: style.animationName, count: style.animationIterationCount };
  });

test("Tozy floats gently a few times, then stops", async ({ page }) => {
  await page.goto("/");
  await expect(mascot(page)).toHaveAttribute("data-tozy-mood", "idle");
  // Finite loop: Tozy does not keep pulling attention away from the cards.
  expect(await animation(page)).toEqual({ name: "tozy-float", count: "4" });
});

test("tapping Tozy plays a short hop, then Tozy rests", async ({ page }) => {
  await page.goto("/");
  await tozy(page).click();
  await expect(mascot(page)).toHaveAttribute("data-tozy-mood", "cheer");
  expect((await animation(page)).name).toBe("tozy-hop");
  await expect(mascot(page)).toHaveAttribute("data-tozy-mood", "still");
  expect((await animation(page)).name).toBe("none");
});

test("the Hear Tozy button also makes Tozy hop", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Hear Tozy" }).click();
  await expect(mascot(page)).toHaveAttribute("data-tozy-mood", "cheer");
});

test("reduced motion: Tozy stays still but still responds to taps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect((await animation(page)).name).toBe("none");
  await tozy(page).click();
  await expect(mascot(page)).toHaveAttribute("data-tozy-mood", "cheer");
  expect((await animation(page)).name).toBe("none");
});
