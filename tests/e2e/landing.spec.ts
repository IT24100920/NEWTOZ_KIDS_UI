import { expect, test, type Page } from "@playwright/test";

const SECTIONS = ["Watch", "Read", "Play", "Sing", "Colour"];

test("landing page shows Tozy's welcome and the five activity cards", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Newtoz Kids");
  await expect(page.getByRole("heading", { level: 1, name: "Hi, I'm Tozy!" })).toBeVisible();

  const activities = page.getByRole("list", { name: "Activities" });
  await expect(activities.getByRole("link")).toHaveCount(5);
  for (const name of SECTIONS) {
    await expect(activities.getByRole("link", { name })).toHaveAttribute("href", `/${name.toLowerCase()}`);
  }
});

test("header keeps Home top-left and a small Parents button top-right", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  const home = header.getByRole("link", { name: "Home" });
  const parents = header.getByRole("link", { name: "Parents" });
  await expect(home).toHaveAttribute("aria-current", "page");
  await expect(header.getByRole("button", { name: "Turn sound off" })).toBeVisible();

  const homeBox = (await home.boundingBox())!;
  const parentsBox = (await parents.boundingBox())!;
  expect(homeBox.x).toBeLessThan(parentsBox.x);
  expect(parentsBox.width * parentsBox.height).toBeLessThan(homeBox.width * homeBox.height * 2);
});

test("tapping a card opens its section page with a way back home", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("list", { name: "Activities" }).getByRole("link", { name: "Play" }).click();
  await expect(page).toHaveURL(/\/play$/);
  await expect(page.getByRole("heading", { level: 1, name: "Play" })).toBeVisible();
  await expect(page.getByText("Coming soon!")).toBeVisible();

  await page.getByRole("main").getByRole("link", { name: "Back home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("unknown paths are not treated as sections", async ({ page }) => {
  const response = await page.goto("/dance");
  expect(response?.status()).toBe(404);
});

async function answerGate(page: Page, correct: boolean) {
  const label = await page.getByText(/^What is \d+ × \d+\?$/).textContent();
  const [, a, b] = label!.match(/(\d+) × (\d+)/)!;
  const value = Number(a) * Number(b) + (correct ? 0 : 1);
  await page.getByLabel(/What is/).fill(String(value));
  await page.getByRole("button", { name: "Continue" }).click();
}

test("Parents area is behind a parent gate", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Parents" }).click();
  await expect(page).toHaveURL(/\/parents$/);
  await expect(page.getByText("Ask a grown-up!")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Parents", exact: true })).toHaveCount(0);

  await answerGate(page, false);
  await expect(page.getByRole("alert").filter({ hasText: "not right" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Parents", exact: true })).toHaveCount(0);

  await answerGate(page, true);
  await expect(page.getByRole("heading", { level: 1, name: "Parents", exact: true })).toBeVisible();

  const sound = page.getByRole("checkbox", { name: "Sound on" });
  await expect(sound).toBeChecked();
  await sound.uncheck();
  await expect(page.getByRole("banner").getByRole("button", { name: "Turn sound on" })).toBeVisible();
  await sound.check();
});

for (const viewport of [
  { name: "small phone", width: 320, height: 568, cols: 2, cardsOnFirstScreen: false },
  { name: "phone", width: 375, height: 812, cols: 2, cardsOnFirstScreen: false },
  { name: "phone landscape", width: 667, height: 375, cols: 5, cardsOnFirstScreen: true },
  { name: "tablet portrait", width: 768, height: 1024, cols: 3, cardsOnFirstScreen: true },
  { name: "tablet landscape", width: 1024, height: 768, cols: 5, cardsOnFirstScreen: true },
  { name: "desktop", width: 1440, height: 900, cols: 5, cardsOnFirstScreen: true },
]) {
  test(`${viewport.name}: landing fits, no sideways scroll, 76px kids targets`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    const result = await page.evaluate(() => {
      const kidsTargets = [
        ...document.querySelectorAll("main a, main button, header a[aria-label='Home'], header button"),
      ];
      const tooSmall = kidsTargets
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 75.5 || r.height < 75.5))
        .map(({ el }) => el.getAttribute("aria-label") || el.textContent);
      const list = document.querySelector("ul[aria-label='Activities']")!;
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        tooSmall,
        cols: getComputedStyle(list).gridTemplateColumns.split(" ").length,
        cardsBottom: list.lastElementChild!.getBoundingClientRect().bottom,
      };
    });
    expect(result.scrollWidth).toBeLessThanOrEqual(result.clientWidth);
    expect(result.tooSmall).toEqual([]);
    expect(result.cols).toBe(viewport.cols);
    if (viewport.cardsOnFirstScreen) {
      // Tozy and all five cards fit without scrolling.
      expect(result.cardsBottom).toBeLessThanOrEqual(viewport.height);
    }
  });
}
