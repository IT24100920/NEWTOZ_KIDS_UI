"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useKidsTapFeedback } from "./KidsAudioProvider";
import { KIDS_FOCUS_RING, type KidsPreviewState } from "./kidsSections";

/**
 * One age band. The bands themselves are NOT defined in this component: the
 * exact age groups are still an open question in the research report, so the
 * caller passes the approved list in.
 */
export interface KidsAgeBand {
  id: string;
  /** Large visible label, e.g. the age range. Keep it short. */
  label: string;
  /** Optional small caption under the label (e.g. "years"). */
  caption?: string;
  /** Optional picture for the band (the report suggests a picture-based age filter). */
  icon?: React.ReactNode;
  /** Accessible name and spoken prompt, e.g. "Ages 3 to 5". Defaults to the label. */
  spokenLabel?: string;
}

export interface KidsAgeBandNavProps {
  bands: KidsAgeBand[];
  /** id of the selected band, or null/undefined for none. */
  value?: string | null;
  onChange?: (id: string) => void;
  /** Accessible name for the group, e.g. "Choose your age". */
  label: string;
  /**
   * Link mode: when given, each band renders as a link inside a <nav> and the
   * selected band gets aria-current="page". Otherwise the bands behave as a
   * radio group (arrow keys move and select).
   */
  getHref?: (band: KidsAgeBand) => string;
  /** Documentation only: force a state on one band for the preview page. */
  previewState?: { id: string; state: KidsPreviewState };
  className?: string;
}

const bandBase = [
  "relative flex min-h-[76px] min-w-[76px] w-full flex-col items-center justify-center gap-1 rounded-2xl border-[3px] px-4 py-3",
  "text-center touch-manipulation select-none cursor-pointer",
  "transition-[background-color,border-color,box-shadow,transform] duration-150 motion-reduce:transition-none",
  "kids-pressed:shadow-none motion-safe:kids-pressed:translate-y-1",
  KIDS_FOCUS_RING,
];

const bandIdle = [
  "border-border-strong bg-surface text-foreground shadow-[0_4px_0_var(--color-border-strong)]",
  "kids-hover:border-secondary-hover kids-hover:bg-primary-soft motion-safe:kids-hover:-translate-y-0.5",
];

const bandSelected =
  "border-primary bg-primary text-white shadow-[0_4px_0_var(--color-primary-hover)] dark:border-secondary";

function BandContent({ band, selected }: { band: KidsAgeBand; selected: boolean }) {
  return (
    <>
      {band.icon && (
        <span aria-hidden="true" className="[&_svg]:size-8">
          {band.icon}
        </span>
      )}
      <span className="text-2xl font-extrabold leading-none sm:text-3xl">{band.label}</span>
      {band.caption && <span className="text-sm font-bold leading-tight opacity-90">{band.caption}</span>}
      {selected && (
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-full border-2 border-surface bg-accent text-primary [&_svg]:size-4"
        >
          <Check strokeWidth={3.5} />
        </span>
      )}
    </>
  );
}

export function KidsAgeBandNav({
  bands,
  value,
  onChange,
  label,
  getHref,
  previewState,
  className,
}: KidsAgeBandNavProps) {
  const tapFeedback = useKidsTapFeedback();
  const itemRefs = React.useRef<Array<HTMLElement | null>>([]);

  const selectedIndex = bands.findIndex((band) => band.id === value);
  // Roving tab stop: the selected band, or the first band when none is selected.
  const tabStopIndex = selectedIndex >= 0 ? selectedIndex : 0;

  const select = (band: KidsAgeBand) => {
    tapFeedback(band.spokenLabel ?? band.label);
    onChange?.(band.id);
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = bands.length - 1;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    itemRefs.current[next]?.focus();
    select(bands[next]);
  };

  // Each band is at least 88 px wide (above the 76 px minimum), so three bands
  // fit on one row on a phone; extra bands wrap instead of scrolling sideways.
  const listClasses = cn(
    "grid grid-cols-[repeat(auto-fit,minmax(min(100%,5.5rem),1fr))] gap-4",
    className
  );

  if (getHref) {
    return (
      <nav aria-label={label}>
        <ul className={listClasses}>
          {bands.map((band) => {
            const selected = band.id === value;
            return (
              <li key={band.id} className="flex">
                <Link
                  href={getHref(band)}
                  aria-current={selected ? "page" : undefined}
                  aria-label={band.spokenLabel}
                  data-preview-state={previewState?.id === band.id ? previewState.state : undefined}
                  className={cn(bandBase, selected ? bandSelected : bandIdle)}
                  onClick={() => select(band)}
                >
                  <BandContent band={band} selected={selected} />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <div role="radiogroup" aria-label={label} className={listClasses}>
      {bands.map((band, index) => {
        const selected = band.id === value;
        return (
          <button
            key={band.id}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={band.spokenLabel}
            tabIndex={index === tabStopIndex ? 0 : -1}
            data-preview-state={previewState?.id === band.id ? previewState.state : undefined}
            className={cn(bandBase, selected ? bandSelected : bandIdle)}
            onClick={() => select(band)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <BandContent band={band} selected={selected} />
          </button>
        );
      })}
    </div>
  );
}
