// Sahl Anser Masool's portfolio: "Thoughts, in oil". A painted door to knock on, a living dusk painting with
// thoughts rising as paint, the dive into deep water where the molecular field tells the journey, then the work.
import Door from '@/components/site/Door';
import CommandHost from '@/components/site/CommandHost';
import { Nav, Hero, Journey, Work, Wins, Toolbox, Contact, Footer } from '@/components/site/Sections';

export default function Home() {
  return (
    <>
      <Door />
      <Nav />
      <main id="main">
        <Hero />
        <Journey />
        <Work />
        <Wins />
        <Toolbox />
        <Contact />
      </main>
      <Footer />
      <CommandHost />
    </>
  );
}
