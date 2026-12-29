import { expect, test, type Page } from "@playwright/test";

const EPISODE = "/watch/tozy-says-hello";
const video = (page: Page) => page.locator("video");
const videoState = (page: Page) =>
  video(page).evaluate((el: HTMLVideoElement) => ({ paused: el.paused, time: el.currentTime, muted: el.muted }));

test("Watch page lists the shows and a card opens its episode", async ({ page }) => {
  await page.goto("/watch");
  await expect(page).toHaveTitle("Watch | Newtoz Kids");
  await expect(page.getByRole("heading", { level: 1, name: "Watch" })).toBeVisible();

  const shows = page.getByRole("list", { name: "Shows" }).getByRole("link");
  await expect(shows).toHaveCount(6);
  await expect(shows.first()).toHaveAttribute("href", EPISODE);
  // Nothing plays on the list page.
  await expect(page.locator("video")).toHaveCount(0);

  await shows.first().click();
  await expect(page).toHaveURL(new RegExp(`${EPISODE}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Tozy Says Hello" })).toBeVisible();
});

test("the video never starts by itself", async ({ page }) => {
  await page.goto(EPISODE);
  await expect(page.getByRole("button", { name: "Play video" })).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await videoState(page)).toMatchObject({ paused: true, time: 0 });
});

test("Play and Pause work, captions are on", async ({ page }) => {
  await page.goto(EPISODE);
  await page.getByRole("button", { name: "Play video" }).click();
  await expect.poll(async () => (await videoState(page)).time).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Play video" })).toHaveCount(0);

  await page.getByRole("button", { name: "Pause" }).click();
  await expect.poll(async () => (await videoState(page)).paused).toBe(true);
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();

  const captions = await video(page).evaluate((el: HTMLVideoElement) => el.textTracks[0]?.mode);
  expect(captions).toBe("showing");
});

test("at the end the next episode does not start; the child chooses", async ({ page }) => {
  await page.goto(EPISODE);
  await page.getByRole("button", { name: "Play video" }).click();
  await expect.poll(async () => (await videoState(page)).time).toBeGreaterThan(0);
  // Jump close to the end instead of waiting for the whole video.
  await video(page).evaluate((el: HTMLVideoElement) => (el.currentTime = 5.8));

  await expect(page.getByText("The end!")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${EPISODE}$`));
  await expect(page.getByRole("progressbar", { name: "How much has played" })).toHaveAttribute("aria-valuenow", "100");

  await page.getByRole("button", { name: "Watch again" }).click();
  await expect(page.getByText("The end!")).toHaveCount(0);
  await expect.poll(async () => (await videoState(page)).paused).toBe(false);

  await page.getByRole("button", { name: "Pause" }).click();
  await video(page).evaluate((el: HTMLVideoElement) => {
    el.currentTime = 5.8;
    return el.play();
  });
  await page.getByRole("link", { name: "More shows" }).click();
  await expect(page).toHaveURL(/\/watch$/);
});

test("the video follows the sound toggle in the header", async ({ page }) => {
  await page.goto(EPISODE);
  expect((await videoState(page)).muted).toBe(false);
  await page.getByRole("banner").getByRole("button", { name: "Turn sound off" }).click();
  await expect.poll(async () => (await videoState(page)).muted).toBe(true);
  await page.getByRole("banner").getByRole("button", { name: "Turn sound on" }).click();
  await expect.poll(async () => (await videoState(page)).muted).toBe(false);
});

test("an episode without a video says Coming soon; unknown episodes are 404", async ({ page }) => {
  await page.goto("/watch/bedtime-moon");
  await expect(page.getByText("Coming soon!")).toBeVisible();
  await expect(page.locator("video")).toHaveCount(0);

  const response = await page.goto("/watch/not-a-show");
  expect(response?.status()).toBe(404);
});

test("the back button returns to the shows", async ({ page }) => {
  await page.goto(EPISODE);
  await page.getByRole("main").getByRole("link", { name: "All shows" }).click();
  await expect(page).toHaveURL(/\/watch$/);
});

for (const viewport of [
  { name: "phone", width: 375, height: 812, controlsOnFirstScreen: true },
  { name: "phone landscape", width: 667, height: 375, controlsOnFirstScreen: false },
  { name: "tablet landscape", width: 1024, height: 768, controlsOnFirstScreen: true },
  { name: "desktop", width: 1440, height: 900, controlsOnFirstScreen: true },
]) {
  test(`${viewport.name}: Watch pages fit, no sideways scroll, 76px kids targets`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const path of ["/watch", EPISODE]) {
      await page.goto(path);
      const result = await page.evaluate(() => {
        const tooSmall = [...document.querySelectorAll("main a, main button, header a[aria-label='Home'], header button")]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && (r.width < 75.5 || r.height < 75.5))
          .map(({ el }) => el.getAttribute("aria-label") || el.textContent);
        const controls = document.querySelector("[role='progressbar']")?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          tooSmall,
          controlsBottom: controls ? controls.bottom : null,
        };
      });
      expect(result.overflow).toBeLessThanOrEqual(0);
      expect(result.tooSmall).toEqual([]);
      if (path === EPISODE && viewport.controlsOnFirstScreen) {
        // The video and its buttons fit without scrolling.
        expect(result.controlsBottom).toBeLessThanOrEqual(viewport.height);
      }
    }
  });
}
