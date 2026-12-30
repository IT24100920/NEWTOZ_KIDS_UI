/**
 * Storybooks for the Read page (LT008-D07).
 *
 * SAMPLE DATA. The real stories, pictures and the content data format have
 * not been shared yet (asked LT007), so these are short original placeholder
 * stories. When the real data is ready, replace SAMPLE_STORIES (or load it
 * from the API) and keep the KidsStory shape, or map the API fields onto it.
 *
 * The pages are already here so the storybook reader (D08) can use them.
 */
import type { KidsAgeBand } from "@/shared/components/kids";

export interface KidsStoryPage {
  /** One or two short sentences per page. */
  text: string;
  /** Picture for the page. Without one, the reader shows the cover icon. */
  imageSrc?: string;
}

/** Cover icon keys. Kept as plain strings so story data can come from an API. */
export type KidsStoryCoverIcon = "star" | "moon" | "cat" | "shapes" | "sun" | "fish";

export interface KidsStory {
  /** URL-safe id, used in /read/<id>. */
  id: string;
  /** Short title (one to four words): most children cannot read yet. */
  title: string;
  /** Cover picture. Without one, the cover shows `coverIcon`. */
  coverSrc?: string;
  coverIcon: KidsStoryCoverIcon;
  /** Ids from STORY_AGE_BANDS that the book suits. */
  ageBands: string[];
  pages: KidsStoryPage[];
}

/**
 * SAMPLE AGE BANDS, to be confirmed by LT012. Same sample groups as the UI
 * library preview (from the research report); the report lists the final
 * age groups as an open question. "all" shows every book.
 */
export const ALL_AGES = "all";
export const STORY_AGE_BANDS: KidsAgeBand[] = [
  { id: ALL_AGES, label: "All", caption: "books", spokenLabel: "All books" },
  { id: "2-3", label: "2–3", caption: "years", spokenLabel: "Ages 2 to 3" },
  { id: "3-5", label: "3–5", caption: "years", spokenLabel: "Ages 3 to 5" },
  { id: "6-8", label: "6–8", caption: "years", spokenLabel: "Ages 6 to 8" },
];

export const SAMPLE_STORIES: KidsStory[] = [
  {
    id: "tozy-finds-a-star",
    title: "Tozy Finds a Star",
    coverIcon: "star",
    ageBands: ["2-3", "3-5"],
    pages: [
      { text: "Tozy looks up at the night sky." },
      { text: "One little star is shining bright." },
      { text: "The star winks at Tozy. Tozy waves back!" },
      { text: "Good night, little star. Good night, Tozy." },
    ],
  },
  {
    id: "the-sleepy-moon",
    title: "The Sleepy Moon",
    coverIcon: "moon",
    ageBands: ["2-3", "3-5"],
    pages: [
      { text: "The moon gives a big, sleepy yawn." },
      { text: "The owls say hoo. The frogs say ribbit." },
      { text: "Shh, everyone. The moon is tired." },
      { text: "The moon closes one eye, then the other." },
      { text: "Sweet dreams, moon." },
    ],
  },
  {
    id: "kittys-red-ball",
    title: "Kitty's Red Ball",
    coverIcon: "cat",
    ageBands: ["2-3"],
    pages: [
      { text: "Kitty has a red ball." },
      { text: "Roll, roll, roll! Where did it go?" },
      { text: "Is it under the bed? No!" },
      { text: "It is in the basket. Found it!" },
    ],
  },
  {
    id: "the-shape-hunt",
    title: "The Shape Hunt",
    coverIcon: "shapes",
    ageBands: ["3-5", "6-8"],
    pages: [
      { text: "Let's find shapes at home!" },
      { text: "The clock is a circle." },
      { text: "The window is a square." },
      { text: "The sandwich is a triangle. Yum!" },
      { text: "What shapes can you see?" },
    ],
  },
  {
    id: "hello-sun",
    title: "Hello, Sun!",
    coverIcon: "sun",
    ageBands: ["2-3", "3-5"],
    pages: [
      { text: "The sun wakes up and stretches." },
      { text: "Hello, flowers! Hello, birds!" },
      { text: "The sun makes the day warm and bright." },
      { text: "Thank you, sun!" },
    ],
  },
  {
    id: "little-fish-swims",
    title: "Little Fish Swims",
    coverIcon: "fish",
    ageBands: ["3-5", "6-8"],
    pages: [
      { text: "Little Fish swims in the blue sea." },
      { text: "Swish to the left. Swish to the right." },
      { text: "Little Fish meets a big, friendly whale." },
      { text: "Now they swim together. Splash!" },
    ],
  },
];

export function storiesForAge(ageBand: string): KidsStory[] {
  return ageBand === ALL_AGES ? SAMPLE_STORIES : SAMPLE_STORIES.filter((story) => story.ageBands.includes(ageBand));
}

export function getStory(id: string): KidsStory | undefined {
  return SAMPLE_STORIES.find((story) => story.id === id);
}

/** "1 page", "4 pages": short words a grown-up can read aloud. */
export function formatPageCount(count: number): string {
  return `${count} ${count === 1 ? "page" : "pages"}`;
}
