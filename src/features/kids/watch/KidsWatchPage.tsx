"use client";

import { KidsActivityCard, KidsCardGrid } from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { TozyWelcome } from "@/features/kids/landing/TozyWelcome";
import { SAMPLE_EPISODES, formatDuration } from "./episodes";

/**
 * Watch page (LT008-D06): a grid of big episode cards. Tapping a card opens
 * the episode; nothing plays on this page.
 */
export function KidsWatchPage() {
  return (
    <KidsPageShell>
      <div className="space-y-10 sm:space-y-12 kids-short:space-y-5">
        <section aria-label="Welcome" className="pt-2 kids-short:pt-0">
          <TozyWelcome
            size="md"
            title="Watch"
            subtitle="Pick a show!"
            spokenText="Let's watch! Tap a picture to pick a show."
          />
        </section>

        <section aria-label="Choose a show">
          <KidsCardGrid label="Shows" maxColumns={4}>
            {SAMPLE_EPISODES.map((episode) => (
              <KidsActivityCard
                key={episode.id}
                section="watch"
                title={episode.title}
                description={formatDuration(episode.durationSeconds)}
                imageSrc={episode.posterSrc}
                href={`/watch/${episode.id}`}
              />
            ))}
          </KidsCardGrid>
        </section>
      </div>
    </KidsPageShell>
  );
}
