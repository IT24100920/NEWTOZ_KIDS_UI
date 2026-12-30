"use client";

import * as React from "react";

/**
 * Audio cues for NEWTOZ Kids, following the research report:
 * - every main action can be heard (voice prompt), replayed and muted;
 * - sound only starts after the child taps something (never on page load);
 * - every tap gets a quick response.
 *
 * Tozy's recorded voice lines are not ready yet (open question in the
 * report), so spoken prompts use the browser's built-in speech synthesis as a
 * placeholder. Swap `speak` for recorded audio once LT012 / content supplies it.
 */
interface KidsAudioContextValue {
  /** True when a KidsAudioProvider is mounted. Without it, components stay silent. */
  enabled: boolean;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  /**
   * Speaks a short prompt. Only call this from a user interaction.
   * `lang` (BCP 47) overrides the provider language, e.g. "ta" for a Tamil story.
   */
  speak: (text: string, lang?: string) => void;
  /** Stops anything being spoken (e.g. when the child turns the page). */
  stopSpeaking: () => void;
  /** Plays a short, quiet tap sound. Only call this from a user interaction. */
  playTapCue: () => void;
  /** Speaks the most recent prompt again. */
  replay: () => void;
}

const noop = () => {};

const KidsAudioContext = React.createContext<KidsAudioContextValue>({
  enabled: false,
  muted: true,
  setMuted: noop,
  toggleMuted: noop,
  speak: noop,
  stopSpeaking: noop,
  playTapCue: noop,
  replay: noop,
});

const MUTED_STORAGE_KEY = "newtoz_kids_sound_muted";
const MUTED_CHANGE_EVENT = "newtoz-kids-muted-change";
let fallbackMuted = false;

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTED_STORAGE_KEY) === "true";
  } catch {
    return fallbackMuted;
  }
}

function subscribeMuted(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(MUTED_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(MUTED_CHANGE_EVENT, callback);
  };
}

export interface KidsAudioProviderProps {
  children: React.ReactNode;
  /** BCP 47 language for spoken prompts. */
  lang?: string;
}

export function KidsAudioProvider({ children, lang = "en" }: KidsAudioProviderProps) {
  const muted = React.useSyncExternalStore(subscribeMuted, readMuted, () => false);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const lastPromptRef = React.useRef<{ text: string; lang?: string }>({ text: "" });

  const setMuted = React.useCallback((next: boolean) => {
    fallbackMuted = next;
    try {
      window.localStorage.setItem(MUTED_STORAGE_KEY, String(next));
    } catch {
      // Keep the choice in memory when browser storage is unavailable.
    }
    if (next && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    window.dispatchEvent(new Event(MUTED_CHANGE_EVENT));
  }, []);

  const toggleMuted = React.useCallback(() => setMuted(!readMuted()), [setMuted]);

  const speakNow = React.useCallback(
    (text: string, textLang?: string) => {
      if (readMuted() || !text || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = textLang ?? lang;
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      synth.speak(utterance);
    },
    [lang]
  );

  const speak = React.useCallback(
    (text: string, textLang?: string) => {
      lastPromptRef.current = { text, lang: textLang };
      speakNow(text, textLang);
    },
    [speakNow]
  );

  const stopSpeaking = React.useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const replay = React.useCallback(
    () => speakNow(lastPromptRef.current.text, lastPromptRef.current.lang),
    [speakNow]
  );

  const playTapCue = React.useCallback(() => {
    if (readMuted() || typeof window === "undefined") return;
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      const ctx = audioContextRef.current ?? new AudioContextClass();
      audioContextRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.1);
    } catch {
      // Audio is an enhancement only; visual feedback still happens.
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      void audioContextRef.current?.close();
    };
  }, []);

  const value = React.useMemo<KidsAudioContextValue>(
    () => ({ enabled: true, muted, setMuted, toggleMuted, speak, stopSpeaking, playTapCue, replay }),
    [muted, setMuted, toggleMuted, speak, stopSpeaking, playTapCue, replay]
  );

  return <KidsAudioContext.Provider value={value}>{children}</KidsAudioContext.Provider>;
}

export function useKidsAudio() {
  return React.useContext(KidsAudioContext);
}

/**
 * Shared tap handler: quick sound plus an optional spoken prompt.
 * Returns a stable function components can call inside onClick.
 */
export function useKidsTapFeedback() {
  const { speak, playTapCue } = useKidsAudio();
  return React.useCallback(
    (voicePrompt?: string) => {
      playTapCue();
      if (voicePrompt) speak(voicePrompt);
    },
    [speak, playTapCue]
  );
}
