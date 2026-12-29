import type { Metadata } from "next";
import { KidsWatchPage } from "@/features/kids/watch/KidsWatchPage";

export const metadata: Metadata = { title: "Watch" };

export default function WatchPage() {
  return <KidsWatchPage />;
}
