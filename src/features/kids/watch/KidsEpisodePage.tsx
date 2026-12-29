"use client";

import { ArrowLeft, LayoutGrid } from "lucide-react";
import { KidsLinkButton } from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { KidsVideoPlayer } from "./KidsVideoPlayer";
import type { KidsEpisode } from "./episodes";

/** One episode: a big way back to the shows, the title and the player. */
export function KidsEpisodePage({ episode }: { episode: KidsEpisode }) {
  return (
    <KidsPageShell>
      {/* Width follows the screen height so the video and its buttons fit on one screen. */}
      <div className="mx-auto flex w-full max-w-[max(20rem,min(56rem,calc((100svh-22rem)*16/9)))] flex-col gap-6 kids-short:gap-3">
        <div className="flex items-center gap-4">
          <KidsLinkButton href="/watch" label="All shows" iconOnly icon={<ArrowLeft />} variant="outline" />
          <h1 className="min-w-0 text-3xl font-extrabold leading-tight sm:text-4xl kids-short:text-2xl">
            {episode.title}
          </h1>
        </div>
        <KidsVideoPlayer
          src={episode.videoSrc}
          title={episode.title}
          durationSeconds={episode.durationSeconds}
          posterSrc={episode.posterSrc}
          captionsSrc={episode.captionsSrc}
          endActions={
            <KidsLinkButton href="/watch" label="More shows" icon={<LayoutGrid />} variant="secondary" />
          }
        />
      </div>
    </KidsPageShell>
  );
}
