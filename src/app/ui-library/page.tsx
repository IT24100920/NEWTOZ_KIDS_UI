import type { Metadata } from "next";
import { KidsUiLibraryPreview } from "@/features/kids/preview/KidsUiLibraryPreview";

export const metadata: Metadata = {
  title: "NEWTOZ Kids UI Component Library",
  robots: { index: false, follow: false },
};

/** Component preview page for the NEWTOZ Kids UI Component Library (LT008-D03). */
export default function UiLibraryPage() {
  return <KidsUiLibraryPreview />;
}
