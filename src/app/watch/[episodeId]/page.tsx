import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KidsEpisodePage } from "@/features/kids/watch/KidsEpisodePage";
import { SAMPLE_EPISODES, getEpisode } from "@/features/kids/watch/episodes";

type EpisodePageProps = { params: Promise<{ episodeId: string }> };

// Only known episodes exist; any other id is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SAMPLE_EPISODES.map((episode) => ({ episodeId: episode.id }));
}

export async function generateMetadata({ params }: EpisodePageProps): Promise<Metadata> {
  const episode = getEpisode((await params).episodeId);
  return episode ? { title: `${episode.title} | Watch` } : {};
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const episode = getEpisode((await params).episodeId);
  if (!episode) notFound();
  return <KidsEpisodePage episode={episode} />;
}
