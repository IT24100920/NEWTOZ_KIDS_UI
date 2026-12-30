"use client";

import { KidsActivityCard, KidsCardGrid } from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { TozyWelcome } from "@/features/kids/landing/TozyWelcome";
import { SAMPLE_STORIES, formatPageCount } from "./stories";
import { STORY_COVER_ICONS } from "./storyCovers";

/**
 * Read page (LT008-D07): the storybook library. A grid of big book cards;
 * tapping a card opens the book. Nothing is read aloud until the child taps.
 */
export function KidsReadPage() {
  return (
    <KidsPageShell>
      <div className="space-y-10 sm:space-y-12 kids-short:space-y-5">
        <section aria-label="Welcome" className="pt-2 kids-short:pt-0">
          <TozyWelcome
            size="md"
            title="Read"
            subtitle="Pick a book!"
            spokenText="Let's read! Tap a book to open it."
          />
        </section>

        <section aria-label="Choose a book">
          <KidsCardGrid label="Books" maxColumns={4}>
            {SAMPLE_STORIES.map((story) => {
              const Icon = STORY_COVER_ICONS[story.coverIcon];
              return (
                <KidsActivityCard
                  key={story.id}
                  title={story.title}
                  icon={<Icon strokeWidth={2.4} />}
                  description={formatPageCount(story.pages.length)}
                  imageSrc={story.coverSrc}
                  href={`/read/${story.id}`}
                />
              );
            })}
          </KidsCardGrid>
        </section>
      </div>
    </KidsPageShell>
  );
}
