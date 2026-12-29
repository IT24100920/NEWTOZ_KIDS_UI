"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useKidsTapFeedback } from "./KidsAudioProvider";
import { KIDS_FOCUS_RING, KIDS_SECTIONS, type KidsPreviewState, type KidsSectionId } from "./kidsSections";

/**
 * Large picture card for NEWTOZ Kids (landing page sections, episodes, books,
 * songs, colouring pages). Follows the research report:
 * - the whole card is one big tap target;
 * - a picture/icon is always paired with a short title, so no reading is needed;
 * - optional voice prompt on tap, with a short tap sound;
 * - selected state uses a border, a tick badge AND colour (never colour alone).
 */
const cardBase = [
  "group relative flex h-full w-full min-w-0 flex-col gap-3 rounded-3xl border-[3px] p-3 text-left",
  "touch-manipulation select-none",
  "transition-[background-color,border-color,box-shadow,transform] duration-150 motion-reduce:transition-none",
  KIDS_FOCUS_RING,
];

const cardInteractive = [
  "cursor-pointer",
  "kids-hover:border-secondary-hover motion-safe:kids-hover:-translate-y-1",
  "kids-pressed:shadow-none motion-safe:kids-pressed:translate-y-1",
];

const cardIdle = "border-border bg-surface text-foreground shadow-[0_6px_0_var(--color-border)]";
const cardSelected =
  "border-secondary-hover bg-primary-soft text-foreground shadow-[0_6px_0_var(--color-secondary-hover)]";
const cardDisabled = "cursor-not-allowed opacity-50 shadow-none";

export interface KidsActivityCardProps {
  /** Short title, one or two words where possible. */
  title: string;
  /** Section the card belongs to; supplies the default icon. */
  section?: KidsSectionId;
  /** Custom icon; overrides the section icon. */
  icon?: React.ReactNode;
  /** Optional one-line description (kept short: most users cannot read yet). */
  description?: string;
  /** Optional picture (e.g. a book cover or episode still). */
  imageSrc?: string;
  /** Alt text for the picture. Defaults to empty (decorative) because the title names the card. */
  imageAlt?: string;
  /** "cover" for photos/covers, "contain" for cut-out artwork such as Tozy. */
  imageFit?: "cover" | "contain";
  /** Renders the card as a link. */
  href?: string;
  /** Called when the card is tapped (button mode or link mode). */
  onSelect?: () => void;
  /** Marks the card as the current choice. */
  selected?: boolean;
  disabled?: boolean;
  /** Spoken on tap. Defaults to the title. Pass "" to stay silent. */
  voicePrompt?: string;
  /** Documentation only: render a state statically on the preview page. */
  previewState?: KidsPreviewState;
  className?: string;
}

export function KidsActivityCard({
  title,
  section,
  icon,
  description,
  imageSrc,
  imageAlt = "",
  imageFit = "cover",
  href,
  onSelect,
  selected = false,
  disabled = false,
  voicePrompt,
  previewState,
  className,
}: KidsActivityCardProps) {
  const tapFeedback = useKidsTapFeedback();
  const SectionIcon = section ? KIDS_SECTIONS[section].icon : null;
  const iconNode = icon ?? (SectionIcon ? <SectionIcon strokeWidth={2.4} /> : null);

  const handleSelect = () => {
    tapFeedback(voicePrompt ?? title);
    onSelect?.();
  };

  const classes = cn(
    cardBase,
    disabled ? cardDisabled : cardInteractive,
    selected ? cardSelected : cardIdle,
    className
  );

  const content = (
    <>
      <span
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl",
          selected ? "bg-surface" : "bg-primary-soft"
        )}
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
            className={cn(imageFit === "contain" ? "object-contain p-2" : "object-cover")}
          />
        ) : (
          iconNode && (
            <span aria-hidden="true" className="text-primary dark:text-secondary [&_svg]:size-14 sm:[&_svg]:size-16">
              {iconNode}
            </span>
          )
        )}
        {selected && (
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full border-2 border-surface bg-secondary-hover text-white dark:text-primary [&_svg]:size-5"
          >
            <Check strokeWidth={3.5} />
          </span>
        )}
      </span>
      <span className="flex min-w-0 items-center gap-2.5 px-1 pb-1">
        {imageSrc && iconNode && (
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary [&_svg]:size-6"
          >
            {iconNode}
          </span>
        )}
        <span className="flex min-w-0 flex-col">
          <span className="break-words text-xl font-extrabold leading-tight sm:text-2xl kids-short:text-lg">{title}</span>
          {description && (
            <span className="mt-0.5 line-clamp-2 text-base font-semibold leading-snug text-muted">
              {description}
            </span>
          )}
        </span>
      </span>
    </>
  );

  if (href && !disabled) {
    return (
      <Link
        href={href}
        aria-current={selected ? "page" : undefined}
        data-preview-state={previewState}
        className={classes}
        onClick={handleSelect}
      >
        {content}
      </Link>
    );
  }

  if (href && disabled) {
    return (
      <span aria-disabled="true" className={classes}>
        {content}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={onSelect ? selected : undefined}
      data-preview-state={previewState}
      className={classes}
      onClick={handleSelect}
    >
      {content}
    </button>
  );
}

const gridColumns = {
  3: "@2xl:grid-cols-3",
  4: "@2xl:grid-cols-3 @4xl:grid-cols-4",
  5: "@2xl:grid-cols-3 @4xl:grid-cols-5 kids-short:@xl:grid-cols-5 kids-short:gap-3",
} as const;

export interface KidsCardGridProps {
  children: React.ReactNode;
  /** Most cards per row on wide containers. Landing page sections use 5. */
  maxColumns?: keyof typeof gridColumns;
  /** Accessible name for the list. */
  label?: string;
  className?: string;
}

/**
 * Responsive card list. Uses container queries, so it adapts to the space it
 * is placed in: 1 column below 272 px, 2 on phones, 3 on tablets, up to
 * `maxColumns` on wide screens.
 */
export function KidsCardGrid({ children, maxColumns = 5, label, className }: KidsCardGridProps) {
  return (
    <div className={cn("@container w-full", className)}>
      <ul aria-label={label} className={cn("grid grid-cols-1 gap-4 @[17rem]:grid-cols-2", gridColumns[maxColumns])}>
        {React.Children.toArray(children).map((child, index) => (
          <li key={React.isValidElement(child) && child.key != null ? child.key : index} className="min-w-0">
            {child}
          </li>
        ))}
      </ul>
    </div>
  );
}
