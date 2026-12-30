import { expect, test } from "@playwright/test";

const BOOK = "/read/tozy-finds-a-star";

test("Read page lists the books and a card opens its book", async ({ page }) => {
  await page.goto("/read");
  await expect(page).toHaveTitle("Read | Newtoz Kids");
  await expect(page.getByRole("heading", { level: 1, name: "Read" })).toBeVisible();

  const books = page.getByRole("list", { name: "Books" }).getByRole("link");
  await expect(books).toHaveCount(6);
  await expect(books.first()).toHaveAttribute("href", BOOK);
  await expect(books.first()).toContainText("4 pages");

  await books.first().click();
  await expect(page).toHaveURL(new RegExp(`${BOOK}$`));
  await expect(page).toHaveTitle("Tozy Finds a Star | Read | Newtoz Kids");
  await expect(page.getByRole("heading", { level: 1, name: "Tozy Finds a Star" })).toBeVisible();
});

test("the landing page Read card opens the library", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("list", { name: "Activities" }).getByRole("link", { name: "Read" }).click();
  await expect(page).toHaveURL(/\/read$/);
  await expect(page.getByRole("list", { name: "Books" })).toBeVisible();
});

test("a book page shows the cover, page count and says the reader is coming soon", async ({ page }) => {
  await page.goto(BOOK);
  await expect(page.getByTestId("story-cover")).toBeVisible();
  await expect(page.getByText("4 pages")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Reading this book is coming soon!");
  await expect(page.getByRole("button", { name: "Hear the name" })).toBeVisible();
});

test("Hear the name speaks the title only after a tap", async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    (window as unknown as { __spoken: string[] }).__spoken = spoken;
    window.speechSynthesis.speak = (u: SpeechSynthesisUtterance) => void spoken.push(u.text);
  });
  await page.goto(BOOK);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken)).toEqual([]);

  await page.getByRole("button", { name: "Hear the name" }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken))
    .toEqual(["Tozy Finds a Star"]);
});

test("back and More books return to the library; unknown books are 404", async ({ page }) => {
  await page.goto(BOOK);
  await page.getByRole("main").getByRole("link", { name: "All books" }).click();
  await expect(page).toHaveURL(/\/read$/);

  await page.goto(BOOK);
  await page.getByRole("link", { name: "More books" }).click();
  await expect(page).toHaveURL(/\/read$/);

  const response = await page.goto("/read/not-a-book");
  expect(response?.status()).toBe(404);
});

for (const viewport of [
  { name: "small phone", width: 320, height: 568 },
  { name: "phone", width: 375, height: 812 },
  { name: "phone landscape", width: 667, height: 375 },
  { name: "tablet landscape", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
]) {
  test(`${viewport.name}: Read pages fit, no sideways scroll, 76px kids targets`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const path of ["/read", BOOK]) {
      await page.goto(path);
      const result = await page.evaluate(() => {
        const tooSmall = [...document.querySelectorAll("main a, main button, header a[aria-label='Home'], header button")]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && (r.width < 75.5 || r.height < 75.5))
          .map(({ el }) => el.getAttribute("aria-label") || el.textContent);
        const firstCard = document.querySelector("main ul[aria-label='Books'] a")?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          tooSmall,
          firstCardTop: firstCard ? firstCard.top : null,
        };
      });
      expect(result.overflow).toBeLessThanOrEqual(0);
      expect(result.tooSmall).toEqual([]);
      if (result.firstCardTop !== null) {
        // The first book starts on the first screen.
        expect(result.firstCardTop).toBeLessThan(viewport.height);
      }
    }
  });
}
