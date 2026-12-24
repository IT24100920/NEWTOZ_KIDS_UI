"use client";

import * as React from "react";
import Link from "next/link";
import { useKidsAudio } from "@/shared/components/kids";

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-border py-5 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-base font-bold">{title}</h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

const comingSoon = (
  <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold text-foreground">Coming soon</span>
);

/**
 * Parents area (research report): a plain, adult-style page, so children can
 * tell it is not their area, with time limit, sound and language settings.
 * Only the sound setting works today; the others wait on product decisions.
 */
export function ParentsArea() {
  const { muted, setMuted } = useKidsAudio();
  const soundId = React.useId();
  const timeId = React.useId();
  const languageId = React.useId();

  return (
    <div className="mx-auto max-w-2xl pt-2">
      <h1 className="text-2xl font-bold">Parents</h1>
      <p className="mt-1 text-sm text-muted">Settings for this device.</p>

      <div className="mt-6 rounded-2xl border border-border bg-surface px-6">
        <SettingRow title="Sound" description="Tap sounds and Tozy's spoken prompts.">
          <label htmlFor={soundId} className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
            <input
              id={soundId}
              type="checkbox"
              checked={!muted}
              onChange={(event) => setMuted(!event.target.checked)}
              className="size-5 cursor-pointer accent-[var(--color-primary)]"
            />
            Sound on
          </label>
        </SettingRow>

        <SettingRow title="Play time limit" description="Ask your child to take a break after a set time.">
          <div className="flex items-center">
            <label htmlFor={timeId} className="sr-only">
              Play time limit
            </label>
            <select
              id={timeId}
              disabled
              className="h-11 rounded-lg border border-border-strong bg-surface px-3 text-sm disabled:opacity-60"
            >
              <option>No limit</option>
            </select>
            {comingSoon}
          </div>
        </SettingRow>

        <SettingRow title="Language" description="Language for stories, songs and Tozy's voice.">
          <div className="flex items-center">
            <label htmlFor={languageId} className="sr-only">
              Language
            </label>
            <select
              id={languageId}
              disabled
              className="h-11 rounded-lg border border-border-strong bg-surface px-3 text-sm disabled:opacity-60"
            >
              <option>English</option>
            </select>
            {comingSoon}
          </div>
        </SettingRow>
      </div>

      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-bold hover:border-secondary-hover"
      >
        Back to Newtoz Kids
      </Link>
    </div>
  );
}
