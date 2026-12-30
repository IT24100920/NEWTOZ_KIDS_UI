import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KIDS_SECTION_ORDER, KIDS_SECTIONS, type KidsSectionId } from "@/shared/components/kids/kidsSections";
import { ComingSoonSection } from "@/features/kids/sections/ComingSoonSection";

type SectionPageProps = { params: Promise<{ section: string }> };

// Only the known sections exist; any other path is a 404.
export const dynamicParams = false;

// Sections with their own route folder (src/app/watch, src/app/read) are left out here.
const BUILT_SECTIONS: KidsSectionId[] = ["watch", "read"];
const PLACEHOLDER_SECTIONS = KIDS_SECTION_ORDER.filter((id) => !BUILT_SECTIONS.includes(id));

export function generateStaticParams() {
  return PLACEHOLDER_SECTIONS.map((section) => ({ section }));
}

function isSection(value: string): value is KidsSectionId {
  return (PLACEHOLDER_SECTIONS as string[]).includes(value);
}

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const { section } = await params;
  return isSection(section) ? { title: KIDS_SECTIONS[section].label } : {};
}

/** Section pages (Play, Sing, Colour): placeholders until each is built. */
export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  return <ComingSoonSection section={section} />;
}
