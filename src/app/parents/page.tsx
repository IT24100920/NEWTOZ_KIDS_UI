import type { Metadata } from "next";
import { ParentsPage } from "@/features/kids/parents/ParentsPage";

export const metadata: Metadata = { title: "Parents" };

export default function Page() {
  return <ParentsPage />;
}
