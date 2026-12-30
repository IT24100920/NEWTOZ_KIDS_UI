"use client";

import Image from "next/image";
import { ArrowLeft, BookOpen, LibraryBig, Volume2 } from "lucide-react";
import { KidsButton, KidsLinkButton, useKidsAudio } from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { formatPageCount, type KidsStory } from "./stories";
import { STORY_COVER_ICONS } from "./storyCovers";

/**
 * One book's cover page (LT008-D07): a big cover, the title (which the child
 * can hear), how long the book is, and a big way back to the library.
 * The page-by-page storybook reader is the next task (D08); until then the
 * page says the reader is coming soon instead of showing a button that does
 * nothing.
 */
export function KidsStoryPage({ story }: { story: KidsStory }) {
  const { speak } = useKidsAudio();
  const Icon = STORY_COVER_ICONS[story.coverIcon];
  const pageCount = formatPageCount(story.pages.length);

  return (
    <KidsPageShell>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 kids-short:gap-3">
        <div className="flex items-center gap-4">
          <KidsLinkButton href="/read" label="All books" iconOnly icon={<ArrowLeft />} variant="outline" />
          <h1 className="min-w-0 text-3xl font-extrabold leading-tight sm:text-4xl kids-short:text-2xl">
            {story.title}
          </h1>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-10 kids-short:flex-row kids-short:items-start kids-short:gap-6">
          {/* The cover repeats the title, so the picture itself is decorative. */}
          <div
            data-testid="story-cover"
            className="relative flex aspect-[3/4] w-56 shrink-0 items-center justify-center overflow-hidden rounded-[2rem] border-[3px] border-primary-soft-border bg-primary-soft shadow-[0_6px_0_var(--color-primary-soft-border)] sm:w-64 kids-short:w-36"
          >
            {story.coverSrc ? (
              <Image src={story.coverSrc} alt="" fill sizes="16rem" className="object-cover" priority />
            ) : (
              <span aria-hidden="true" className="text-primary dark:text-secondary [&_svg]:size-24 sm:[&_svg]:size-28 kids-short:[&_svg]:size-16">
                <Icon strokeWidth={2} />
              </span>
            )}
          </div>

          <div className="flex w-full min-w-0 flex-col items-center gap-5 sm:items-start kids-short:items-start kids-short:gap-3">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-lg font-extrabold text-primary">
              <BookOpen aria-hidden="true" className="size-6" />
              {pageCount}
            </p>

            <KidsButton
              variant="primary"
              size="lg"
              icon={<Volume2 />}
              tapSound
              onClick={() => speak(story.title)}
            >
              Hear the name
            </KidsButton>

            <p
              role="status"
              className="rounded-2xl border-2 border-dashed border-border-strong px-5 py-3 text-center text-lg font-bold text-muted sm:text-left"
            >
              Reading this book is coming soon!
            </p>

            <KidsLinkButton href="/read" label="More books" icon={<LibraryBig />} variant="secondary" />
          </div>
        </div>
      </div>
    </KidsPageShell>
  );
}
