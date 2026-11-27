import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import KineticBand from '@/components/sections/KineticBand';
import Team from '@/components/sections/Team';
import Clients from '@/components/sections/Clients';
import Contact from '@/components/sections/Contact';
import Effects from '@/components/motion/Effects';
import IntroWipe from '@/components/motion/IntroWipe';

export default function Home() {
  return (
    <>
      <IntroWipe />
      <main id="contenido">
        <Hero />
        <Services />
        <KineticBand items={['Cerca para crear', 'Cerca para crecer']} />
        <Team />
        <Clients />
        <Contact />
      </main>
      <Effects />
    </>
  );
}
