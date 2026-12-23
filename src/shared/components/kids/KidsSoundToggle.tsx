"use client";

import * as React from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { KidsIconButton, type KidsIconButtonProps } from "./KidsButton";
import { useKidsAudio } from "./KidsAudioProvider";

type ToggleProps = Omit<KidsIconButtonProps, "label" | "children" | "onClick" | "voicePrompt" | "tapSound">;

/**
 * Mute / unmute button for spoken prompts and tap sounds (research checklist:
 * "Instructions can be heard, replayed and muted"). Needs a KidsAudioProvider.
 */
export function KidsSoundToggle(props: ToggleProps) {
  const { muted, toggleMuted, enabled } = useKidsAudio();
  if (!enabled) return null;
  return (
    <KidsIconButton
      variant="outline"
      shape="circle"
      label={muted ? "Turn sound on" : "Turn sound off"}
      aria-pressed={!muted}
      tapSound={false}
      voicePrompt=""
      onClick={toggleMuted}
      {...props}
    >
      {muted ? <VolumeX /> : <Volume2 />}
    </KidsIconButton>
  );
}

/** Replays the last spoken prompt. Needs a KidsAudioProvider. */
export function KidsReplayButton(props: ToggleProps) {
  const { replay, muted, enabled } = useKidsAudio();
  if (!enabled) return null;
  return (
    <KidsIconButton
      variant="outline"
      shape="circle"
      label="Hear it again"
      tapSound={false}
      voicePrompt=""
      disabled={muted}
      onClick={replay}
      {...props}
    >
      <RotateCcw />
    </KidsIconButton>
  );
}
