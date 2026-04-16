import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Problem from '@/components/Problem';
import Layers from '@/components/Layers';
import Stats from '@/components/Stats';
import Footer from '@/components/Footer';
import InteractiveBackground from '@/components/InteractiveBackground';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <InteractiveBackground />
      <div className="relative z-10">
        <Navbar />
        <Hero />
        <Stats />
        <Problem />
        <Layers />
        <Footer />
      </div>
    </main>
  );
}
