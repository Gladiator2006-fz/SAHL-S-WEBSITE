'use client';

import type { CSSProperties, ReactNode } from 'react';
import { MultiplaneScrollHero } from '@/components/ui/multiplane-scroll-hero';

// Everything below the landing page, as six slides over the live sunset sea (Voyage), which keeps
// sailing behind them as the page scrolls.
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
      planes={[]}
      slides={SLIDES.map((s, i) => ({ ...s, content: sections[i] }))}
      description="My work in six slides, over a sea at sunset"
      // the deck's cards and top button start under the site's own bar
      style={{ '--msh-offset': '68px' } as CSSProperties}
    />
  );
}
