import { expect, test, type Page } from "@playwright/test";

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

test("the age buttons filter the books", async ({ page }) => {
  await page.goto("/read");
  const ages = page.getByRole("radiogroup", { name: "Books for ages" });
  const books = page.getByRole("list", { name: "Books" }).getByRole("link");
  await expect(ages.getByRole("radio", { name: "All books" })).toHaveAttribute("aria-checked", "true");
  await expect(books).toHaveCount(6);

  await ages.getByRole("radio", { name: "Ages 2 to 3" }).click();
  await expect(ages.getByRole("radio", { name: "Ages 2 to 3" })).toHaveAttribute("aria-checked", "true");
  await expect(books).toHaveCount(4);

  await ages.getByRole("radio", { name: "Ages 6 to 8" }).click();
  await expect(books).toHaveCount(2);
  await expect(books.first()).toContainText("The Shape Hunt");

  await ages.getByRole("radio", { name: "All books" }).click();
  await expect(books).toHaveCount(6);
});

test("the landing page Read card opens the library", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("list", { name: "Activities" }).getByRole("link", { name: "Read" }).click();
  await expect(page).toHaveURL(/\/read$/);
  await expect(page.getByRole("list", { name: "Books" })).toBeVisible();
});

type Spoken = { text: string; lang: string };

/** Records what is spoken instead of speaking, and pretends the device has these voices. */
async function fakeSpeech(page: Page, voiceLangs: string[]) {
  await page.addInitScript((langs) => {
    const log = { spoken: [] as { text: string; lang: string }[], cancels: 0 };
    (window as unknown as { __speech: typeof log }).__speech = log;
    const synth = window.speechSynthesis;
    synth.speak = (u: SpeechSynthesisUtterance) => void log.spoken.push({ text: u.text, lang: u.lang });
    synth.cancel = () => void log.cancels++;
    synth.getVoices = () => langs.map((lang) => ({ lang }) as SpeechSynthesisVoice);
  }, voiceLangs);
}
const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { __speech: { spoken: Spoken[] } }).__speech.spoken);

const spread = (page: Page) => page.getByTestId("book-spread");

test("a book opens on its cover", async ({ page }) => {
  await page.goto(BOOK);
  await expect(spread(page)).toContainText("Tozy Finds a Star");
  await expect(spread(page)).toContainText("4 pages");
  await expect(page.getByText("Cover", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
});

test("Next and Previous turn the pages; the end lets the child choose", async ({ page }) => {
  await page.goto(BOOK);
  const next = page.getByRole("button", { name: "Next page" });
  const previous = page.getByRole("button", { name: "Previous page" });

  await next.click();
  await expect(page.getByText("Page 1 of 4")).toBeVisible();
  await expect(page.getByTestId("page-text")).toHaveText("Tozy looks up at the night sky.");
  await next.click();
  await expect(page.getByTestId("page-text")).toHaveText("One little star is shining bright.");
  await previous.click();
  await expect(page.getByText("Page 1 of 4")).toBeVisible();

  for (let i = 0; i < 4; i++) await next.click();
  await expect(spread(page)).toContainText("The end!");
  await expect(next).toBeDisabled();
  // The book stays here: nothing opens by itself.
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(new RegExp(`${BOOK}$`));

  await page.getByRole("button", { name: "Read again" }).click();
  await expect(page.getByText("Cover", { exact: true })).toBeVisible();

  for (let i = 0; i < 5; i++) await next.click();
  await page.getByRole("link", { name: "More books" }).click();
  await expect(page).toHaveURL(/\/read$/);
});

test("swipe and the arrow keys also turn the pages", async ({ page }) => {
  await page.goto(BOOK);
  const book = page.getByRole("region", { name: "Book" });
  const box = (await book.boundingBox())!;
  const y = box.y + box.height / 2;

  // Swipe left: next page.
  await page.mouse.move(box.x + box.width * 0.8, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, y, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByText("Page 1 of 4")).toBeVisible();

  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Page 2 of 4")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("Page 1 of 4")).toBeVisible();

  // Swipe right: previous page.
  await page.mouse.move(box.x + box.width * 0.2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, y, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByText("Cover", { exact: true })).toBeVisible();
});

test("Read to me reads only after a tap, and turning the page stops it", async ({ page }) => {
  await fakeSpeech(page, ["en-US"]);
  await page.goto(BOOK);
  await page.waitForTimeout(500);
  expect(await spoken(page)).toEqual([]);

  await page.getByRole("button", { name: "Read to me" }).click();
  await expect.poll(() => spoken(page)).toEqual([{ text: "Tozy Finds a Star", lang: "en" }]);

  const cancelsBefore = await page.evaluate(() => (window as unknown as { __speech: { cancels: number } }).__speech.cancels);
  await page.getByRole("button", { name: "Next page" }).click();
  const cancelsAfter = await page.evaluate(() => (window as unknown as { __speech: { cancels: number } }).__speech.cancels);
  expect(cancelsAfter).toBeGreaterThan(cancelsBefore);
  // The new page is not read by itself.
  await page.waitForTimeout(300);
  expect(await spoken(page)).toHaveLength(1);

  await page.getByRole("button", { name: "Read to me" }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toEqual({ text: "Tozy looks up at the night sky.", lang: "en" });
});

test("the book can be read in English, Tamil and Sinhala", async ({ page }) => {
  await fakeSpeech(page, ["en-US", "ta-IN"]);
  await page.goto(BOOK);
  const languages = page.getByRole("radiogroup", { name: "Story language" });
  await expect(languages.getByRole("radio")).toHaveCount(3);
  await expect(languages.getByRole("radio", { name: "English" })).toHaveAttribute("aria-checked", "true");

  await page.getByRole("button", { name: "Next page" }).click();
  await languages.getByRole("radio", { name: "Tamil" }).click();
  // The child stays on the same page.
  await expect(page.getByText("Page 1 of 4")).toBeVisible();
  await expect(page.getByTestId("page-text")).toHaveText("டோசி இரவு வானத்தைப் பார்க்கிறது.");
  await expect(page.getByTestId("page-text")).toHaveAttribute("lang", "ta");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("டோசியும் நட்சத்திரமும்");

  await page.getByRole("button", { name: "Read to me" }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toEqual({ text: "டோசி இரவு வானத்தைப் பார்க்கிறது.", lang: "ta" });

  // This device has no Sinhala voice: the page still shows Sinhala, and the button says why it can't read.
  await languages.getByRole("radio", { name: "Sinhala" }).click();
  await expect(page.getByTestId("page-text")).toHaveText("ටෝසි රාත්‍රී අහස දිහා බලනවා.");
  await expect(page.getByText("No Sinhala voice on this device yet")).toBeVisible();
  const readToMe = page.getByRole("button", { name: "Read to me" });
  await expect(readToMe).toHaveAttribute("aria-disabled", "true");
  const before = (await spoken(page)).length;
  await readToMe.click({ force: true });
  await page.waitForTimeout(300);
  expect(await spoken(page)).toHaveLength(before);
});

test("a book with only English has no language buttons", async ({ page }) => {
  await page.goto("/read/the-sleepy-moon");
  await expect(page.getByRole("radiogroup", { name: "Story language" })).toHaveCount(0);
});

test("back returns to the library; unknown books are 404", async ({ page }) => {
  await page.goto(BOOK);
  await page.getByRole("main").getByRole("link", { name: "All books" }).click();
  await expect(page).toHaveURL(/\/read$/);

  const response = await page.goto("/read/not-a-book");
  expect(response?.status()).toBe(404);
});

for (const viewport of [
  { name: "small phone", width: 320, height: 568, readerOnFirstScreen: false },
  { name: "phone", width: 375, height: 812, readerOnFirstScreen: true },
  { name: "phone landscape", width: 667, height: 375, readerOnFirstScreen: false },
  { name: "tablet landscape", width: 1024, height: 768, readerOnFirstScreen: true },
  { name: "desktop", width: 1440, height: 900, readerOnFirstScreen: true },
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
        // The first thing to choose (the age buttons, then the books) starts on the first screen.
        const firstChoice = document.querySelector("main [role='radiogroup'] [role='radio']")?.getBoundingClientRect();
        const nextButton = document.querySelector("main button[aria-label='Next page']")?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          tooSmall,
          firstChoiceTop: firstChoice ? firstChoice.top : null,
          nextButtonBottom: nextButton ? nextButton.bottom : null,
        };
      });
      expect(result.overflow).toBeLessThanOrEqual(0);
      expect(result.tooSmall).toEqual([]);
      if (result.firstChoiceTop !== null) {
        expect(result.firstChoiceTop).toBeLessThan(viewport.height);
      }
      if (path === BOOK && viewport.readerOnFirstScreen) {
        // The page and its turn buttons fit without scrolling.
        expect(result.nextButtonBottom).toBeLessThanOrEqual(viewport.height);
      }
    }
  });
}
