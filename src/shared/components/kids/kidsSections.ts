import { BookOpen, Clapperboard, Music, Palette, Puzzle, type LucideIcon } from "lucide-react";

/**
 * Size foundations for NEWTOZ Kids, taken from the Newtoz Kids child UI/UX
 * research report (22 Dec 2026):
 * - Main buttons must be at least 2 cm x 2 cm, "roughly 76 px in CSS"
 *   (to be confirmed on a real phone and tablet).
 * - Leave enough space between buttons so children do not mis-tap.
 *
 * Colours are NOT defined here: the Kids components only use the existing
 * semantic tokens from src/app/globals.css (primary, secondary, accent,
 * surface, border, success, warning, danger).
 */
export const KIDS_TOUCH_TARGET_PX = 76;

/** Gap between neighbouring tap targets (Tailwind gap-4 = 16px). */
export const KIDS_TAP_GAP_CLASS = "gap-4";

/** The five child-facing sections named in the research report. */
export type KidsSectionId = "watch" | "read" | "play" | "sing" | "colour";

export interface KidsSectionDefinition {
  id: KidsSectionId;
  /** One-word label, as the report recommends (one or two words). */
  label: string;
  /** Picture that is always paired with the label. */
  icon: LucideIcon;
}

/**
 * Section icons and labels. The report asks for every section to have its own
 * colour and icon; the icons are set here, but the section colours are still
 * an open item for LT012, so every section currently uses the shared tokens.
 */
export const KIDS_SECTIONS: Record<KidsSectionId, KidsSectionDefinition> = {
  watch: { id: "watch", label: "Watch", icon: Clapperboard },
  read: { id: "read", label: "Read", icon: BookOpen },
  play: { id: "play", label: "Play", icon: Puzzle },
  sing: { id: "sing", label: "Sing", icon: Music },
  colour: { id: "colour", label: "Colour", icon: Palette },
};

export const KIDS_SECTION_ORDER: KidsSectionId[] = ["watch", "read", "play", "sing", "colour"];

/**
 * Thicker keyboard focus ring for Kids controls. The global `:focus-visible`
 * rule in globals.css is unlayered (2 px), so these utilities use `!` to win
 * and widen it to 4 px with the same colour token.
 */
export const KIDS_FOCUS_RING =
  "kids-focus:outline-4! kids-focus:outline-offset-4! kids-focus:outline-secondary-hover!";

/** States that the preview page can force for documentation purposes. */
export type KidsPreviewState = "hover" | "pressed" | "focus";
