import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StoryPage from '@/components/site/StoryPage';
import { STORIES } from '@/components/site/stories';

export const dynamicParams = false;

export function generateStaticParams() {
  return STORIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const story = STORIES.find((s) => s.slug === slug);
  if (!story) return {};
  return { title: `${story.name}: behind the scenes | Sahl Anser`, description: story.hook };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = STORIES.find((s) => s.slug === slug);
  if (!story) notFound();
  return <StoryPage slug={story.slug} />;
}
