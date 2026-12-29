"use client";

import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useKidsTapFeedback } from "./KidsAudioProvider";
import { KIDS_FOCUS_RING, type KidsPreviewState } from "./kidsSections";

/**
 * Kids button styles. Same variant names as the shared Button
 * (src/shared/components/ui/button.tsx) and the same colour tokens, scaled up
 * for young children:
 * - minimum 76 px x 76 px tap target (≈ 2 cm, research report);
 * - large, bold label that may wrap (labels grow in other languages);
 * - "chunky" bottom edge that collapses on press for clear tap feedback;
 * - 4 px focus ring for keyboard users;
 * - movement only when the user has not asked for reduced motion.
 */
export const kidsButtonVariants = cva(
  [
    "relative inline-flex max-w-full select-none items-center justify-center gap-3 rounded-2xl",
    "text-center font-extrabold leading-tight touch-manipulation cursor-pointer",
    "transition-[background-color,border-color,box-shadow,transform] duration-150 motion-reduce:transition-none",
    KIDS_FOCUS_RING,
    "motion-safe:kids-hover:-translate-y-0.5",
    "kids-pressed:shadow-none motion-safe:kids-pressed:translate-y-1",
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:shadow-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          "border-2 border-transparent bg-primary text-white",
          "shadow-[0_4px_0_var(--color-primary-hover)]",
          "kids-hover:bg-primary-hover kids-pressed:bg-primary-hover",
        ],
        secondary: [
          "border-2 border-primary-soft-border bg-primary-soft text-foreground",
          "shadow-[0_4px_0_var(--color-primary-soft-border)]",
          "kids-hover:bg-primary-soft-border kids-pressed:bg-primary-soft-border",
        ],
        outline: [
          "border-2 border-border-strong bg-surface text-foreground",
          "shadow-[0_4px_0_var(--color-border-strong)]",
          "kids-hover:border-secondary-hover kids-hover:bg-primary-soft",
          "kids-pressed:border-secondary-hover kids-pressed:bg-primary-soft",
        ],
        accent: [
          "border-2 border-transparent bg-accent text-primary",
          "shadow-[0_4px_0_var(--color-accent-hover)]",
          "kids-hover:bg-accent-pressed kids-pressed:bg-accent-pressed",
        ],
      },
      size: {
        default: "min-h-[76px] min-w-[76px] px-6 py-3 text-lg [&_svg]:size-7",
        lg: "min-h-[88px] min-w-[88px] px-8 py-4 text-xl [&_svg]:size-8",
        icon: "size-[76px] shrink-0 p-0 [&_svg]:size-9",
      },
      shape: {
        rounded: "",
        circle: "rounded-full",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
      shape: "rounded",
      fullWidth: false,
    },
  }
);

export interface KidsButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof kidsButtonVariants> {
  /** Picture shown with the label. The report asks for every label to have one. */
  icon?: React.ReactNode;
  iconPosition?: "start" | "end";
  /** Short spoken prompt played on tap (inside a KidsAudioProvider, if not muted). */
  voicePrompt?: string;
  /** Play the short tap sound on click. Defaults to true. */
  tapSound?: boolean;
  /** Documentation only: render a state statically on the preview page. */
  previewState?: KidsPreviewState;
}

export const KidsButton = React.forwardRef<HTMLButtonElement, KidsButtonProps>(
  (
    {
      className,
      variant,
      size,
      shape,
      fullWidth,
      icon,
      iconPosition = "start",
      voicePrompt,
      tapSound = true,
      previewState,
      type = "button",
      onClick,
      children,
      ...props
    },
    ref
  ) => {
    const tapFeedback = useKidsTapFeedback();

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (props["aria-disabled"] === true || props["aria-disabled"] === "true") {
        event.preventDefault();
        return;
      }
      if (tapSound || voicePrompt) tapFeedback(voicePrompt);
      onClick?.(event);
    };

    const iconNode = icon ? (
      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
        {icon}
      </span>
    ) : null;

    return (
      <button
        ref={ref}
        type={type}
        data-preview-state={previewState}
        className={cn(kidsButtonVariants({ variant, size, shape, fullWidth }), className)}
        onClick={handleClick}
        {...props}
      >
        {iconPosition === "start" && iconNode}
        {children != null && children !== false && <span className="min-w-0 break-words">{children}</span>}
        {iconPosition === "end" && iconNode}
      </button>
    );
  }
);
KidsButton.displayName = "KidsButton";

export interface KidsLinkButtonProps
  extends Omit<React.ComponentProps<typeof Link>, "children">,
    Omit<VariantProps<typeof kidsButtonVariants>, "fullWidth"> {
  /** Accessible name and spoken prompt. Shown as text unless iconOnly is set. */
  label: string;
  icon?: React.ReactNode;
  /** Show only the icon (76 px square); the label stays as the accessible name. */
  iconOnly?: boolean;
  voicePrompt?: string;
}

/**
 * A link that looks and responds like a KidsButton (e.g. Home, Back home).
 * Navigation must stay a real link so it works with the keyboard, middle-click
 * and the browser's back button.
 */
export function KidsLinkButton({
  label,
  icon,
  iconOnly = false,
  voicePrompt,
  variant,
  size,
  shape,
  className,
  onClick,
  ...props
}: KidsLinkButtonProps) {
  const tapFeedback = useKidsTapFeedback();
  return (
    <Link
      aria-label={iconOnly ? label : undefined}
      className={cn(kidsButtonVariants({ variant, size: iconOnly ? "icon" : size, shape }), className)}
      onClick={(event) => {
        tapFeedback(voicePrompt ?? label);
        onClick?.(event);
      }}
      {...props}
    >
      {icon && (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
          {icon}
        </span>
      )}
      {!iconOnly && <span className="min-w-0 break-words">{label}</span>}
    </Link>
  );
}

export interface KidsIconButtonProps
  extends Omit<KidsButtonProps, "size" | "icon" | "iconPosition" | "children" | "fullWidth"> {
  /** Accessible name. Required because the button has no visible text. */
  label: string;
  /** The icon to show. */
  children: React.ReactNode;
}

/**
 * Square (or round) icon-only button with a 76 px tap target. The label is
 * used as the accessible name and, unless a voicePrompt is given, is also what
 * is spoken on tap, so a child who cannot read still hears what it does.
 */
export const KidsIconButton = React.forwardRef<HTMLButtonElement, KidsIconButtonProps>(
  ({ label, children, voicePrompt, ...props }, ref) => (
    <KidsButton ref={ref} size="icon" aria-label={label} voicePrompt={voicePrompt ?? label} {...props}>
      <span aria-hidden="true" className="inline-flex items-center justify-center">
        {children}
      </span>
    </KidsButton>
  )
);
KidsIconButton.displayName = "KidsIconButton";
