"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen, LibraryBig, RotateCcw, Volume2 } from "lucide-react";
import {
  KidsAgeBandNav,
  KidsButton,
  KidsIconButton,
  KidsLinkButton,
  useKidsAudio,
} from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { cn } from "@/lib/utils";
import {
  STORY_LANGUAGES,
  formatPageCount,
  inLanguage,
  storyLanguages,
  type KidsLocalizedText,
  type KidsStory,
  type KidsStoryLanguage,
} from "./stories";
import { STORY_COVER_ICONS } from "./storyCovers";

/**
 * Storybook reader (LT008-D08). One book: the cover, then one page at a time,
 * then "The end!". Follows the research report:
 * - big Previous / Next buttons, plus swipe and the arrow keys;
 * - nothing is read aloud until the child taps "Read to me";
 * - turning the page stops the reading (and only plays the tap sound); the
 *   next page is never read by itself;
 * - the book's language can be switched (English, Tamil, Sinhala) when the
 *   book has those translations.
 *
 * Read-aloud uses the browser's speech voices as a placeholder until Tozy's
 * recorded voice lines arrive. Many devices have no Tamil or Sinhala voice, so
 * the button says so instead of reading with the wrong voice.
 */
const THE_END: KidsLocalizedText = { en: "The end!", ta: "முடிந்தது!", si: "අවසානයි!" };

/** Swipe distance (px) that turns the page. */
const SWIPE_PX = 60;

/** Primary language subtags of the speech voices on this device, e.g. "en,ta". */
function readVoiceLanguages(): string {
  if (!("speechSynthesis" in window)) return "";
  const langs = window.speechSynthesis.getVoices().map((voice) => voice.lang.toLowerCase().split(/[-_]/)[0]);
  return [...new Set(langs)].sort().join(",");
}

function subscribeVoices(callback: () => void) {
  if (!("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", callback);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", callback);
}

function useCanSpeak(lang: KidsStoryLanguage): boolean {
  const voices = React.useSyncExternalStore(subscribeVoices, readVoiceLanguages, () => "");
  // English falls back to the device's default voice, which is almost always English.
  return lang === "en" || voices.split(",").includes(lang);
}

export function KidsStoryPage({ story }: { story: KidsStory }) {
  const { speak, stopSpeaking, playTapCue } = useKidsAudio();
  const languages = storyLanguages(story);
  const [lang, setLang] = React.useState<KidsStoryLanguage>("en");
  // 0 = cover, 1..n = pages, n + 1 = the end.
  const [position, setPosition] = React.useState(0);
  const [direction, setDirection] = React.useState<"next" | "previous" | null>(null);
  const canSpeak = useCanSpeak(lang);

  const pageCount = story.pages.length;
  const endPosition = pageCount + 1;
  const title = inLanguage(story.title, lang);
  const Icon = STORY_COVER_ICONS[story.coverIcon];
  const page = position >= 1 && position <= pageCount ? story.pages[position - 1] : null;
  const languageName = STORY_LANGUAGES.find((option) => option.id === lang)?.spokenLabel ?? lang;

  const goTo = React.useCallback(
    (next: number) => {
      if (next < 0 || next > endPosition) return;
      stopSpeaking();
      setDirection(next > position ? "next" : "previous");
      setPosition(next);
    },
    [endPosition, position, stopSpeaking]
  );

  // Arrow keys turn the page (but not while moving between the language buttons).
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[role='radiogroup'], input, textarea, select")) return;
      if (event.key === "ArrowRight") goTo(position + 1);
      if (event.key === "ArrowLeft") goTo(position - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, position]);

  // Stop reading when the child leaves the book.
  React.useEffect(() => stopSpeaking, [stopSpeaking]);

  const swipeStart = React.useRef<number | null>(null);

  const textToRead =
    position === 0 ? title : page ? inLanguage(page.text, lang) : inLanguage(THE_END, lang);

  const changeLanguage = (next: string) => {
    stopSpeaking();
    setLang(next as KidsStoryLanguage);
  };

  const pageLabel =
    position === 0 ? "Cover" : position === endPosition ? "The end" : `Page ${position} of ${pageCount}`;

  return (
    <KidsPageShell>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 kids-short:gap-3">
        <div className="flex items-center gap-4">
          <KidsLinkButton href="/read" label="All books" iconOnly icon={<ArrowLeft />} variant="outline" />
          <h1 lang={lang} className="min-w-0 break-words text-3xl font-extrabold leading-tight sm:text-4xl kids-short:text-2xl">
            {title}
          </h1>
        </div>

        {languages.length > 1 && (
          <KidsAgeBandNav
            label="Story language"
            bands={STORY_LANGUAGES.filter((option) => languages.includes(option.id))}
            value={lang}
            onChange={changeLanguage}
            className="max-w-lg [&_span]:text-xl sm:[&_span]:text-2xl"
          />
        )}

        <section
          aria-label="Book"
          className="touch-pan-y select-none overflow-hidden rounded-[2rem] border-[3px] border-primary-soft-border bg-surface p-5 shadow-[0_6px_0_var(--color-primary-soft-border)] sm:p-6 kids-short:p-4"
          onPointerDown={(event) => {
            swipeStart.current = event.clientX;
          }}
          onPointerUp={(event) => {
            if (swipeStart.current === null) return;
            const dx = event.clientX - swipeStart.current;
            swipeStart.current = null;
            if (dx <= -SWIPE_PX) goTo(position + 1);
            if (dx >= SWIPE_PX) goTo(position - 1);
          }}
          onPointerCancel={() => {
            swipeStart.current = null;
          }}
        >
          <div
            key={position}
            data-testid="book-spread"
            className={cn(
              "flex min-h-56 flex-col items-center gap-5 text-center sm:min-h-52 sm:flex-row sm:gap-8 sm:text-left kids-short:min-h-0 kids-short:flex-row kids-short:text-left",
              direction === "next" && "motion-safe:animate-page-in-next",
              direction === "previous" && "motion-safe:animate-page-in-previous"
            )}
          >
            {position === endPosition ? (
              <div className="flex w-full flex-col items-center gap-6 py-4 kids-short:py-0">
                <p lang={lang} className="text-4xl font-extrabold sm:text-5xl kids-short:text-3xl">
                  {inLanguage(THE_END, lang)}
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <KidsButton variant="accent" icon={<RotateCcw />} onClick={() => goTo(0)}>
                    Read again
                  </KidsButton>
                  <KidsLinkButton href="/read" label="More books" icon={<LibraryBig />} variant="secondary" />
                </div>
              </div>
            ) : (
              <>
                {/* The picture is decorative: the words tell the story. */}
                <div
                  data-testid="story-cover"
                  className={cn(
                    "relative flex shrink-0 items-center justify-center overflow-hidden rounded-[1.5rem] bg-primary-soft",
                    position === 0 ? "aspect-[3/4] w-40 sm:w-52" : "aspect-square w-36 sm:w-48",
                    "kids-short:w-24"
                  )}
                >
                  {(page?.imageSrc ?? (position === 0 ? story.coverSrc : undefined)) ? (
                    <Image
                      src={(page?.imageSrc ?? story.coverSrc)!}
                      alt=""
                      fill
                      sizes="13rem"
                      className="object-cover"
                    />
                  ) : (
                    <span aria-hidden="true" className="text-primary dark:text-secondary [&_svg]:size-20 sm:[&_svg]:size-24 kids-short:[&_svg]:size-12">
                      <Icon strokeWidth={2} />
                    </span>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-center gap-4 sm:items-start kids-short:items-start kids-short:gap-2">
                  {position === 0 ? (
                    <>
                      <p lang={lang} className="break-words text-3xl font-extrabold leading-tight sm:text-5xl kids-short:text-2xl">
                        {title}
                      </p>
                      <p className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-lg font-extrabold text-primary">
                        <BookOpen aria-hidden="true" className="size-6" />
                        {formatPageCount(pageCount)}
                      </p>
                    </>
                  ) : (
                    <p
                      lang={lang}
                      data-testid="page-text"
                      className="break-words text-2xl font-bold leading-snug sm:text-4xl sm:leading-snug kids-short:text-xl"
                    >
                      {page && inLanguage(page.text, lang)}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </section>

        <div className="flex items-start justify-between gap-4">
          <KidsIconButton
            label="Previous page"
            voicePrompt=""
            variant="outline"
            disabled={position === 0}
            onClick={() => goTo(position - 1)}
          >
            <ArrowLeft />
          </KidsIconButton>

          <div className="flex min-w-0 flex-col items-center gap-1">
            <KidsButton
              variant="primary"
              icon={<Volume2 />}
              aria-disabled={!canSpeak}
              tapSound={false}
              onClick={() => {
                playTapCue();
                speak(textToRead, lang);
              }}
            >
              Read to me
            </KidsButton>
            <p aria-live="polite" className="text-center text-base font-bold text-muted">
              {canSpeak ? pageLabel : `${pageLabel} · No ${languageName} voice on this device yet`}
            </p>
          </div>

          <KidsIconButton
            label="Next page"
            voicePrompt=""
            variant="primary"
            disabled={position === endPosition}
            onClick={() => goTo(position + 1)}
          >
            <ArrowRight />
          </KidsIconButton>
        </div>
      </div>
    </KidsPageShell>
  );
}
