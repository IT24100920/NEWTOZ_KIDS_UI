"use client";

import {
  KIDS_SECTION_ORDER,
  KIDS_SECTIONS,
  KidsActivityCard,
  KidsCardGrid,
} from "@/shared/components/kids";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { TozyWelcome } from "./TozyWelcome";

/**
 * Newtozkids.com landing page (LT008-D04). Following the research report:
 * a welcome from Tozy, then five large picture cards (Watch, Read, Play,
 * Sing, Colour), with Home top-left and a small Parents button top-right.
 */
export function KidsLandingPage() {
  return (
    <KidsPageShell isHome>
      <div className="space-y-10 sm:space-y-12 kids-short:space-y-5">
        <section aria-label="Welcome" className="pt-2 kids-short:pt-0">
          <TozyWelcome
            title="Hi, I'm Tozy!"
            subtitle="What shall we do today?"
            spokenText="Hi, I'm Tozy! What shall we do today? Tap a picture."
          />
        </section>

        <section aria-label="Choose an activity">
          <KidsCardGrid label="Activities">
            {KIDS_SECTION_ORDER.map((id) => (
              <KidsActivityCard key={id} section={id} title={KIDS_SECTIONS[id].label} href={`/${id}`} />
            ))}
          </KidsCardGrid>
        </section>
      </div>
    </KidsPageShell>
  );
}
