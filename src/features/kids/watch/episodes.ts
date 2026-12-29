/**
 * Episodes for the Watch page (LT008-D06).
 *
 * SAMPLE DATA. LT007 has not yet shared the episode API or data format, so
 * these are placeholders that all play the same short original sample video.
 * When the real data is ready, replace SAMPLE_EPISODES (or load from the API)
 * and keep the KidsEpisode shape, or map the API fields onto it.
 */
export interface KidsEpisode {
  /** URL-safe id, used in /watch/<id>. */
  id: string;
  /** Short title (one to four words): most children cannot read yet. */
  title: string;
  /** Length in seconds, shown on the card. */
  durationSeconds: number;
  /** Video file. Without one, the player shows "Coming soon". */
  videoSrc?: string;
  /** Picture shown before the video starts and on the card. */
  posterSrc?: string;
  /** WebVTT captions (English). */
  captionsSrc?: string;
}

const SAMPLE_VIDEO = "/videos/sample-episode.webm";
const SAMPLE_CAPTIONS = "/videos/sample-episode.en.vtt";

export const SAMPLE_EPISODES: KidsEpisode[] = [
  { id: "tozy-says-hello", title: "Tozy Says Hello", durationSeconds: 6, videoSrc: SAMPLE_VIDEO, captionsSrc: SAMPLE_CAPTIONS },
  { id: "counting-stars", title: "Counting Stars", durationSeconds: 6, videoSrc: SAMPLE_VIDEO, captionsSrc: SAMPLE_CAPTIONS },
  { id: "colours-everywhere", title: "Colours Everywhere", durationSeconds: 6, videoSrc: SAMPLE_VIDEO, captionsSrc: SAMPLE_CAPTIONS },
  { id: "animal-friends", title: "Animal Friends", durationSeconds: 6, videoSrc: SAMPLE_VIDEO, captionsSrc: SAMPLE_CAPTIONS },
  { id: "shape-parade", title: "Shape Parade", durationSeconds: 6, videoSrc: SAMPLE_VIDEO, captionsSrc: SAMPLE_CAPTIONS },
  { id: "bedtime-moon", title: "Bedtime Moon", durationSeconds: 6 },
];

export function getEpisode(id: string): KidsEpisode | undefined {
  return SAMPLE_EPISODES.find((episode) => episode.id === id);
}

/** "6 sec", "5 min", "1 hr 5 min": short words a grown-up can read aloud. */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}
