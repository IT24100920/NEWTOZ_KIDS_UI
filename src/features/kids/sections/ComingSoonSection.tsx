"use client";

import { House } from "lucide-react";
import { KIDS_SECTIONS, KidsLinkButton, type KidsSectionId } from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { TozyWelcome } from "@/features/kids/landing/TozyWelcome";

/**
 * Placeholder for a section page until it is built (Watch LT008-D06,
 * Read D07, Colour D09, and so on). Keeps the same layout as every page and
 * gives a clear, big way back home.
 */
export function ComingSoonSection({ section }: { section: KidsSectionId }) {
  const { label, icon: Icon } = KIDS_SECTIONS[section];

  return (
    <KidsPageShell>
      <div className="flex flex-col items-center gap-10 pt-4">
        <div
          aria-hidden="true"
          className="flex size-32 items-center justify-center rounded-[2rem] bg-primary-soft text-primary dark:text-secondary sm:size-40 [&_svg]:size-16 sm:[&_svg]:size-20"
        >
          <Icon strokeWidth={2.4} />
        </div>
        <TozyWelcome
          size="md"
          title={label}
          subtitle="Coming soon!"
          spokenText={`${label} is coming soon! Let's go back home.`}
        />
        <KidsLinkButton href="/" label="Back home" icon={<House />} variant="accent" size="lg" />
      </div>
    </KidsPageShell>
  );
}
