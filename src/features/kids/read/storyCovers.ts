import { Cat, Fish, Moon, Shapes, Star, Sun, type LucideIcon } from "lucide-react";
import type { KidsStoryCoverIcon } from "./stories";

/**
 * Icons used as book covers until real cover pictures are ready.
 * Kept apart from the story data so that data stays plain JSON.
 */
export const STORY_COVER_ICONS: Record<KidsStoryCoverIcon, LucideIcon> = {
  star: Star,
  moon: Moon,
  cat: Cat,
  shapes: Shapes,
  sun: Sun,
  fish: Fish,
};
