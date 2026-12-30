import type { Metadata } from "next";
import { KidsReadPage } from "@/features/kids/read/KidsReadPage";

export const metadata: Metadata = { title: "Read" };

export default function ReadPage() {
  return <KidsReadPage />;
}
