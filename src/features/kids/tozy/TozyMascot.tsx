"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * - idle: a gentle float that plays a few times and then stops.
 * - cheer: a short hop after the child taps Tozy.
 * - still: no movement.
 */
export type TozyMood = "idle" | "cheer" | "still";

export interface TozyMascotProps {
  mood?: TozyMood;
  /** Called when the cheer animation finishes, so the parent can go back to "still". */
  onCheerEnd?: () => void;
  /** Load the picture early (use for Tozy at the top of the page). */
  priority?: boolean;
  /** Sets the size, e.g. "w-44 sm:w-56". */
  className?: string;
}

const moodClasses: Record<TozyMood, string> = {
  idle: "motion-safe:animate-tozy-float",
  cheer: "motion-safe:animate-tozy-hop",
  still: "",
};

/**
 * The one place that draws Tozy (LT008-D05).
 *
 * For now this is the Tozy picture with CSS motion. When the Tozy Lottie
 * files and the Lottie library are approved, replace the inside of this
 * component with the Lottie player (lazy-loaded, with this picture as the
 * fallback). Pages only pass a mood, so they do not need to change.
 *
 * Research rules: movement is short and gentle, nothing flashes, and users
 * who ask for reduced motion get a still picture (motion-safe: only).
 * The picture is decorative: the button or text around it names it.
 */
export function TozyMascot({ mood = "still", onCheerEnd, priority = false, className }: TozyMascotProps) {
  return (
    <span
      data-tozy-mood={mood}
      className={cn("block origin-bottom", moodClasses[mood], className)}
      onAnimationEnd={(event) => {
        if (event.animationName === "tozy-hop") onCheerEnd?.();
      }}
    >
      <Image
        src="/images/tozy_peek_mascot.png"
        alt=""
        width={512}
        height={366}
        priority={priority}
        className="h-auto w-full"
      />
    </span>
  );
}
