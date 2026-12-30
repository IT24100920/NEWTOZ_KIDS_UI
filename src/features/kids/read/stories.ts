/**
 * Storybooks for the Read page (LT008-D07) and the storybook reader (D08).
 *
 * SAMPLE DATA. The real stories, pictures and the content data format have
 * not been shared yet (asked LT007), so these are short original placeholder
 * stories. When the real data is ready, replace SAMPLE_STORIES (or load it
 * from the API) and keep the KidsStory shape, or map the API fields onto it.
 *
 * Languages: English, Tamil and Sinhala. Two sample books have all three;
 * the others are English only until the real translations arrive. The Tamil
 * and Sinhala sample text must be checked by a native speaker before launch.
 */
import type { KidsAgeBand } from "@/shared/components/kids";

export type KidsStoryLanguage = "en" | "ta" | "si";

export interface KidsStoryLanguageOption {
  id: KidsStoryLanguage;
  /** Written in the language itself, so a parent can find it. */
  label: string;
  /** English name, used as the accessible name and the spoken prompt. */
  spokenLabel: string;
}

export const STORY_LANGUAGES: KidsStoryLanguageOption[] = [
  { id: "en", label: "English", spokenLabel: "English" },
  { id: "ta", label: "தமிழ்", spokenLabel: "Tamil" },
  { id: "si", label: "සිංහල", spokenLabel: "Sinhala" },
];

/** Text in each language. English is always present. */
export type KidsLocalizedText = { en: string } & Partial<Record<Exclude<KidsStoryLanguage, "en">, string>>;

export interface KidsStoryPage {
  /** One or two short sentences per page. */
  text: KidsLocalizedText;
  /** Picture for the page. Without one, the reader shows the cover icon. */
  imageSrc?: string;
}

/** Cover icon keys. Kept as plain strings so story data can come from an API. */
export type KidsStoryCoverIcon = "star" | "moon" | "cat" | "shapes" | "sun" | "fish";

export interface KidsStory {
  /** URL-safe id, used in /read/<id>. */
  id: string;
  /** Short title (one to four words): most children cannot read yet. */
  title: KidsLocalizedText;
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
    title: { en: "Tozy Finds a Star", ta: "டோசியும் நட்சத்திரமும்", si: "ටෝසි සහ තරුව" },
    coverIcon: "star",
    ageBands: ["2-3", "3-5"],
    pages: [
      {
        text: {
          en: "Tozy looks up at the night sky.",
          ta: "டோசி இரவு வானத்தைப் பார்க்கிறது.",
          si: "ටෝසි රාත්‍රී අහස දිහා බලනවා.",
        },
      },
      {
        text: {
          en: "One little star is shining bright.",
          ta: "ஒரு சின்ன நட்சத்திரம் பளிச்சென்று மின்னுகிறது.",
          si: "පුංචි තරුවක් දිලිසෙනවා.",
        },
      },
      {
        text: {
          en: "The star winks at Tozy. Tozy waves back!",
          ta: "நட்சத்திரம் டோசியைப் பார்த்துக் கண் சிமிட்டுகிறது. டோசி கை அசைக்கிறது!",
          si: "තරුව ටෝසිට ඇහැ ගහනවා. ටෝසි අත වනනවා!",
        },
      },
      {
        text: {
          en: "Good night, little star. Good night, Tozy.",
          ta: "இனிய இரவு, சின்ன நட்சத்திரமே. இனிய இரவு, டோசி.",
          si: "සුබ රාත්‍රියක්, පුංචි තරුව. සුබ රාත්‍රියක්, ටෝසි.",
        },
      },
    ],
  },
  {
    id: "the-sleepy-moon",
    title: { en: "The Sleepy Moon" },
    coverIcon: "moon",
    ageBands: ["2-3", "3-5"],
    pages: [
      { text: { en: "The moon gives a big, sleepy yawn." } },
      { text: { en: "The owls say hoo. The frogs say ribbit." } },
      { text: { en: "Shh, everyone. The moon is tired." } },
      { text: { en: "The moon closes one eye, then the other." } },
      { text: { en: "Sweet dreams, moon." } },
    ],
  },
  {
    id: "kittys-red-ball",
    title: { en: "Kitty's Red Ball", ta: "பூனைக்குட்டியின் சிவப்புப் பந்து", si: "පූසාගේ රතු බෝලය" },
    coverIcon: "cat",
    ageBands: ["2-3"],
    pages: [
      {
        text: {
          en: "Kitty has a red ball.",
          ta: "பூனைக்குட்டியிடம் ஒரு சிவப்புப் பந்து இருக்கிறது.",
          si: "පූසා ළඟ රතු බෝලයක් තියෙනවා.",
        },
      },
      {
        text: {
          en: "Roll, roll, roll! Where did it go?",
          ta: "உருளுது, உருளுது, உருளுது! எங்கே போனது?",
          si: "පෙරළෙනවා, පෙරළෙනවා! කොහෙද ගියේ?",
        },
      },
      {
        text: {
          en: "Is it under the bed? No!",
          ta: "கட்டிலுக்குக் கீழே இருக்கிறதா? இல்லை!",
          si: "ඇඳ යට ද? නැහැ!",
        },
      },
      {
        text: {
          en: "It is in the basket. Found it!",
          ta: "அது கூடைக்குள் இருக்கிறது. கண்டுபிடித்துவிட்டோம்!",
          si: "ඒක කූඩය ඇතුළේ. හම්බුණා!",
        },
      },
    ],
  },
  {
    id: "the-shape-hunt",
    title: { en: "The Shape Hunt" },
    coverIcon: "shapes",
    ageBands: ["3-5", "6-8"],
    pages: [
      { text: { en: "Let's find shapes at home!" } },
      { text: { en: "The clock is a circle." } },
      { text: { en: "The window is a square." } },
      { text: { en: "The sandwich is a triangle. Yum!" } },
      { text: { en: "What shapes can you see?" } },
    ],
  },
  {
    id: "hello-sun",
    title: { en: "Hello, Sun!" },
    coverIcon: "sun",
    ageBands: ["2-3", "3-5"],
    pages: [
      { text: { en: "The sun wakes up and stretches." } },
      { text: { en: "Hello, flowers! Hello, birds!" } },
      { text: { en: "The sun makes the day warm and bright." } },
      { text: { en: "Thank you, sun!" } },
    ],
  },
  {
    id: "little-fish-swims",
    title: { en: "Little Fish Swims" },
    coverIcon: "fish",
    ageBands: ["3-5", "6-8"],
    pages: [
      { text: { en: "Little Fish swims in the blue sea." } },
      { text: { en: "Swish to the left. Swish to the right." } },
      { text: { en: "Little Fish meets a big, friendly whale." } },
      { text: { en: "Now they swim together. Splash!" } },
    ],
  },
];

export function storiesForAge(ageBand: string): KidsStory[] {
  return ageBand === ALL_AGES ? SAMPLE_STORIES : SAMPLE_STORIES.filter((story) => story.ageBands.includes(ageBand));
}

export function getStory(id: string): KidsStory | undefined {
  return SAMPLE_STORIES.find((story) => story.id === id);
}

/** Languages the whole book is written in (title and every page). */
export function storyLanguages(story: KidsStory): KidsStoryLanguage[] {
  return STORY_LANGUAGES.map((option) => option.id).filter(
    (lang) => story.title[lang] && story.pages.every((page) => page.text[lang])
  );
}

/** The text in `lang`, falling back to English. */
export function inLanguage(text: KidsLocalizedText, lang: KidsStoryLanguage): string {
  return text[lang] ?? text.en;
}

/** "1 page", "4 pages": short words a grown-up can read aloud. */
export function formatPageCount(count: number): string {
  return `${count} ${count === 1 ? "page" : "pages"}`;
}
