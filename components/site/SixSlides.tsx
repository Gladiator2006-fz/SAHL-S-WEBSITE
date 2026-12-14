'use client';

import type { CSSProperties, ReactNode } from 'react';
import { MultiplaneScrollHero } from '@/components/ui/multiplane-scroll-hero';

// Everything below the landing page, as six slides on the template's forest photograph: one plane of the
// picture per section, the man on the granite arriving with the last one.
// Photo: Wil Stewart on Unsplash. Planes cut by AutomateFlows (the template's own set).
const cdn = (id: string) =>
  `https://vucvdpamtrjkzmubwlts.supabase.co/storage/v1/object/public/users/user_3EFgBcaTwAWLVWzXlHvjY47l6Xk/bento/img-${id}.webp`;

const PLANES = [
  { src: cdn('vk7ggnep'), name: 'Clouds', alt: 'A man on a granite dome looking over a misty forest valley at dawn' },
  { src: cdn('zaxib61o'), name: 'Valley fog' },
  { src: cdn('5tvrr31f'), name: 'Distant trees' },
  { src: cdn('tld7tlvc'), name: 'Forest slope' },
  { src: cdn('m2ezacas'), name: 'Near forest' },
  { src: cdn('5zvdtnxu'), name: 'Granite' },
];

// slide ids match the section ids, so the menu's links land on their slide
const SLIDES = [
  { id: 'work', title: 'Client sites', line: 'Two health sites, designed, built and still live.' },
  { id: 'projects', title: 'Projects', line: 'Trained models inside real products.' },
  { id: 'journey', title: 'Journey', line: 'From biology to AI, in five turns.' },
  { id: 'approach', title: 'Approach', line: 'Four laws I keep on every build.' },
  { id: 'tools', title: 'Toolbox', line: 'What I build with.' },
  { id: 'contact', title: 'Contact', line: 'Bring the hard part.' },
];

export default function SixSlides({ sections }: { sections: ReactNode[] }) {
  return (
    <MultiplaneScrollHero
      planes={PLANES}
      slides={SLIDES.map((s, i) => ({ ...s, content: sections[i] }))}
      focus="72% 50%"
      phoneFocus="94% 50%"
      description="My work in six slides, over a forest valley assembled one layer at a time"
      // the deck's cards and top button start under the site's own bar
      style={{ '--msh-offset': '68px' } as CSSProperties}
    />
  );
}
