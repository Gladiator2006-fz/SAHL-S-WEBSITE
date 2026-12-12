// Sahl Anser Masool's portfolio: "From NEET to neural nets".
// One signature moment (the journey's particle morph over the dream background); everything else quiet.
import DreamCanvas from '@/components/site/DreamCanvas';
import CommandHost from '@/components/site/CommandHost';
import { Nav, Hero, Journey, Work, Wins, Toolbox, Contact, Footer } from '@/components/site/Sections';

export default function Home() {
  return (
    <>
      <DreamCanvas />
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
