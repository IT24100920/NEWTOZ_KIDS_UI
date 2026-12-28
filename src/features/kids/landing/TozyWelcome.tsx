"use client";

import * as React from "react";
import { Volume2 } from "lucide-react";
import { KidsIconButton, useKidsAudio } from "@/shared/components/kids";
import { TozyMascot, type TozyMood } from "@/features/kids/tozy/TozyMascot";
import { cn } from "@/lib/utils";

export interface TozyWelcomeProps {
  /** Large text in Tozy's speech bubble. Rendered as the page heading. */
  title: string;
  /** Optional short line under the title. */
  subtitle?: string;
  /** What Tozy says when tapped. Defaults to title + subtitle. */
  spokenText?: string;
  size?: "lg" | "md";
}

/**
 * Tozy as the guide: a picture of Tozy with a speech bubble. Tozy floats
 * gently for a few seconds, then rests. Tozy speaks and hops only when the
 * child taps Tozy or the speaker button (no autoplay).
 */
export function TozyWelcome({ title, subtitle, spokenText, size = "lg" }: TozyWelcomeProps) {
  const { speak, playTapCue } = useKidsAudio();
  const [mood, setMood] = React.useState<TozyMood>("idle");
  const text = spokenText ?? [title, subtitle].filter(Boolean).join(" ");

  const sayHello = () => {
    playTapCue();
    speak(text);
    setMood("cheer");
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:gap-8 sm:text-left kids-short:gap-6">
      <button
        type="button"
        aria-label="Tap Tozy to hear what Tozy says"
        onClick={sayHello}
        className={cn(
          "shrink-0 cursor-pointer rounded-[2rem] transition-transform duration-150 motion-reduce:transition-none",
          "motion-safe:active:scale-95 kids-focus:outline-4! kids-focus:outline-offset-4! kids-focus:outline-secondary-hover!",
          size === "lg" ? "w-44 sm:w-56 kids-short:w-28" : "w-32 sm:w-40 kids-short:w-24"
        )}
      >
        <TozyMascot mood={mood} onCheerEnd={() => setMood("still")} priority />
      </button>

      <div className="relative min-w-0 max-w-xl rounded-[2rem] border-[3px] border-primary-soft-border bg-surface px-6 py-5 shadow-[0_6px_0_var(--color-primary-soft-border)] kids-short:py-3">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1
              className={cn(
                "font-extrabold leading-tight",
                size === "lg" ? "text-3xl sm:text-4xl kids-short:text-2xl" : "text-2xl sm:text-3xl kids-short:text-2xl"
              )}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-xl font-bold leading-snug text-muted sm:text-2xl kids-short:mt-1 kids-short:text-lg">
                {subtitle}
              </p>
            )}
          </div>
          <KidsIconButton
            label="Hear Tozy"
            variant="secondary"
            shape="circle"
            tapSound={false}
            voicePrompt=""
            onClick={sayHello}
          >
            <Volume2 />
          </KidsIconButton>
        </div>
      </div>
    </div>
  );
}
