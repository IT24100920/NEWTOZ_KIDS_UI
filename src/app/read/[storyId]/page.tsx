import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KidsStoryPage } from "@/features/kids/read/KidsStoryPage";
import { SAMPLE_STORIES, getStory } from "@/features/kids/read/stories";

type StoryPageProps = { params: Promise<{ storyId: string }> };

// Only known books exist; any other id is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SAMPLE_STORIES.map((story) => ({ storyId: story.id }));
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const story = getStory((await params).storyId);
  return story ? { title: `${story.title.en} | Read` } : {};
}

export default async function StoryPage({ params }: StoryPageProps) {
  const story = getStory((await params).storyId);
  if (!story) notFound();
  return <KidsStoryPage story={story} />;
}
