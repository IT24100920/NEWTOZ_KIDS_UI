import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KIDS_SECTION_ORDER, KIDS_SECTIONS, type KidsSectionId } from "@/shared/components/kids/kidsSections";
import { ComingSoonSection } from "@/features/kids/sections/ComingSoonSection";

type SectionPageProps = { params: Promise<{ section: string }> };

// Only the five known sections exist; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return KIDS_SECTION_ORDER.map((section) => ({ section }));
}

function isSection(value: string): value is KidsSectionId {
  return (KIDS_SECTION_ORDER as string[]).includes(value);
}

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const { section } = await params;
  return isSection(section) ? { title: KIDS_SECTIONS[section].label } : {};
}

/** Section pages (Watch, Read, Play, Sing, Colour): placeholders until each is built. */
export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  return <ComingSoonSection section={section} />;
}
