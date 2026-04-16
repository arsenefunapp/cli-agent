'use client';

import { useEffect, useRef } from 'react';

export default function InteractiveBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouse = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      container.style.setProperty('--mx', `${x}%`);
      container.style.setProperty('--my', `${y}%`);
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 overflow-hidden"
      style={{ ['--mx' as any]: '50%', ['--my' as any]: '50%' }}
    >
      {/* Base dark */}
      <div className="absolute inset-0 bg-ink" />

      {/* Cursor-following radial glow */}
      <div
        className="absolute inset-0 opacity-60 transition-opacity"
        style={{
          background:
            'radial-gradient(600px circle at var(--mx) var(--my), rgba(168, 85, 247, 0.15), transparent 40%)',
        }}
      />

      {/* Floating gradient orbs */}
      <div className="absolute top-[-15%] left-[-10%] w-[55vw] h-[55vw] rounded-full opacity-40 blur-[120px] animate-float"
        style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.55) 0%, transparent 70%)' }} />
      <div className="absolute top-[20%] right-[-15%] w-[50vw] h-[50vw] rounded-full opacity-35 blur-[120px] animate-float"
        style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.5) 0%, transparent 70%)', animationDelay: '-4s' }} />
      <div className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] rounded-full opacity-40 blur-[140px] animate-float"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.5) 0%, transparent 70%)', animationDelay: '-8s' }} />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 40%, transparent 100%)',
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink pointer-events-none" />
    </div>
  );
}
