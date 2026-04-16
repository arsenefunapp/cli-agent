import Navbar from '@/components/Navbar';
import InteractiveBackground from '@/components/InteractiveBackground';
import DocsSidebar from '@/components/docs/Sidebar';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <InteractiveBackground />
      <div className="relative z-10">
        <Navbar />
        <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8 md:pt-12 pb-24">
          <div className="grid md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr_160px] gap-10 lg:gap-14">
            <aside className="hidden md:block">
              <DocsSidebar />
            </aside>
            <article className="min-w-0 prose-arsene">
              {children}
            </article>
            <aside className="hidden lg:block" />
          </div>
        </div>
      </div>
    </main>
  );
}
