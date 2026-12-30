"use client";

import * as React from "react";
import { KidsActivityCard, KidsAgeBandNav, KidsCardGrid } from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { TozyWelcome } from "@/features/kids/landing/TozyWelcome";
import { ALL_AGES, STORY_AGE_BANDS, formatPageCount, storiesForAge } from "./stories";
import { STORY_COVER_ICONS } from "./storyCovers";

/**
 * Read page (LT008-D07): the storybook library. Big age buttons filter the
 * books; tapping a card opens the book. Nothing is read aloud until the
 * child taps.
 */
export function KidsReadPage() {
  const [ageBand, setAgeBand] = React.useState(ALL_AGES);
  const stories = storiesForAge(ageBand);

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

        <section aria-label="Choose a book" className="space-y-6 kids-short:space-y-4">
          <KidsAgeBandNav
            label="Books for ages"
            bands={STORY_AGE_BANDS}
            value={ageBand}
            onChange={setAgeBand}
            className="max-w-xl"
          />
          <KidsCardGrid label="Books" maxColumns={4}>
            {stories.map((story) => {
              const Icon = STORY_COVER_ICONS[story.coverIcon];
              return (
                <KidsActivityCard
                  key={story.id}
                  title={story.title.en}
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
