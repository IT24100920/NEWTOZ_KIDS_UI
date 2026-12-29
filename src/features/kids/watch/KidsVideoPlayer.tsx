"use client";

import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { KidsButton, KidsIconButton, useKidsAudio } from "@/shared/components/kids";
import { cn } from "@/lib/utils";

type PlayerStatus = "ready" | "playing" | "paused" | "ended";

export interface KidsVideoPlayerProps {
  /** Video file. Without one, a "Coming soon" panel is shown. */
  src?: string;
  /** Episode title, used to name the video for screen readers. */
  title: string;
  /** Length in seconds; used for the progress bar if the file has no duration. */
  durationSeconds?: number;
  posterSrc?: string;
  /** WebVTT captions (English), shown by default. */
  captionsSrc?: string;
  /** Extra buttons shown when the video ends, e.g. a link back to the episodes. */
  endActions?: React.ReactNode;
  className?: string;
}

/**
 * Simple video player for NEWTOZ Kids (LT008-D06).
 *
 * PLACEHOLDER for LT007's video player: when it is ready, render it here and
 * keep these props so the Watch pages do not change.
 *
 * Research rules:
 * - no autoplay: the video starts only when the child taps Play;
 * - the next episode never starts by itself: at the end the child chooses
 *   "Watch again" or goes back to the episodes;
 * - big buttons (76 px or more), placed under the video so they never cover it;
 * - follows the sound toggle in the header; captions on by default;
 * - no ads and no outside links.
 */
export function KidsVideoPlayer({
  src,
  title,
  durationSeconds,
  posterSrc,
  captionsSrc,
  endActions,
  className,
}: KidsVideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const { muted } = useKidsAudio();
  const [status, setStatus] = React.useState<PlayerStatus>("ready");
  const [progress, setProgress] = React.useState(0);

  // React does not keep the `muted` attribute in sync, so set the property.
  React.useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  if (!src) {
    return (
      <div
        className={cn(
          "flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-border bg-primary-soft p-6 text-center",
          className
        )}
      >
        <p className="text-3xl font-extrabold">Coming soon!</p>
        <p className="text-xl font-bold text-muted">This episode is not ready yet.</p>
      </div>
    );
  }

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.ended) video.currentTime = 0;
    void video.play().catch(() => setStatus("paused"));
  };
  const pause = () => videoRef.current?.pause();
  const togglePlay = () => (status === "playing" ? pause() : play());
  const restart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setProgress(0);
    play();
  };

  const updateProgress = () => {
    const video = videoRef.current;
    if (!video) return;
    const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : durationSeconds;
    if (total) setProgress(Math.min(1, video.currentTime / total));
  };

  const percent = Math.round(progress * 100);
  const isPlaying = status === "playing";

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <div className="relative overflow-hidden rounded-3xl border-[3px] border-border bg-primary shadow-[0_6px_0_var(--color-border)]">
        <video
          ref={videoRef}
          src={src}
          poster={posterSrc}
          aria-label={title}
          preload="metadata"
          playsInline
          crossOrigin="anonymous"
          className="block aspect-video w-full cursor-pointer bg-primary object-contain"
          onClick={togglePlay}
          onPlay={() => setStatus("playing")}
          onPause={(event) => {
            if (!event.currentTarget.ended) setStatus("paused");
          }}
          onEnded={() => {
            setStatus("ended");
            setProgress(1);
          }}
          onTimeUpdate={updateProgress}
        >
          {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" default />}
        </video>

        {status === "ready" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <KidsButton
              aria-label="Play video"
              voicePrompt="Play"
              size="lg"
              shape="circle"
              variant="accent"
              className="pointer-events-auto size-28 [&_svg]:size-12"
              onClick={play}
              icon={<Play fill="currentColor" />}
            />
          </div>
        )}

        {status === "ended" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-primary/85 p-4 text-center text-white">
            <p className="text-2xl font-extrabold sm:text-3xl">The end!</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <KidsButton variant="accent" icon={<RotateCcw />} voicePrompt="Watch again" onClick={restart}>
                Watch again
              </KidsButton>
              {endActions}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <KidsIconButton
          label={isPlaying ? "Pause" : "Play"}
          variant="primary"
          shape="circle"
          onClick={togglePlay}
        >
          {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </KidsIconButton>
        <KidsIconButton label="Start again" variant="outline" shape="circle" onClick={restart}>
          <RotateCcw />
        </KidsIconButton>
        <div
          role="progressbar"
          aria-label="How much has played"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-4 min-w-0 flex-1 overflow-hidden rounded-full border-2 border-border-strong bg-surface"
        >
          <div className="h-full rounded-full bg-secondary-hover" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </div>
  );
}
