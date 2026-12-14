import Nav from '@/components/site/Nav';
import SixSlides from '@/components/site/SixSlides';
import Door from '@/components/site/Door';
import { Aura } from '@/components/site/fx';
import { Hero, Work, Projects, JourneySection, Approach, Tools, Contact, Footer } from '@/components/site/Sections';

export default function Home() {
  return (
    <>
      <Door />
      <Nav />
      <main id="main">
        <Hero />
        <SixSlides
          sections={[
            <Work key="work" />,
            <Projects key="projects" />,
            <JourneySection key="journey" />,
            <Approach key="approach" />,
            <Tools key="tools" />,
            <div key="contact"><Contact /><Footer /></div>,
          ]}
        />
      </main>
      <Aura />
    </>
  );
}
