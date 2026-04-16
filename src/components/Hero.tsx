'use client';

import Image from 'next/image';
import dynamic from 'next/dynamic';

const WalletMultiButton = dynamic(
  async () =>
    (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

export default function Hero() {
  return (
    <section className="relative pt-16 md:pt-24 pb-20 md:pb-32 px-5 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Small badge */}
        <div className="flex justify-center animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-smoke backdrop-blur-sm">
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inline-flex w-full h-full rounded-full bg-cyan-brand opacity-75 animate-ping" />
              <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-cyan-brand" />
            </span>
            <span className="font-mono tracking-wider uppercase">Colosseum Frontier 2026</span>
          </div>
        </div>

        {/* Giant logo glow */}
        <div className="flex justify-center mt-10 md:mt-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="relative">
            <div className="absolute inset-0 blur-3xl opacity-60 animate-glow" style={{ background: 'radial-gradient(circle, #ec4899 0%, transparent 70%)' }} />
            <div className="relative w-20 h-20 md:w-24 md:h-24">
              <Image src="/logo.png" alt="" fill sizes="120px" className="object-contain" priority />
            </div>
          </div>
        </div>

        {/* Tagline */}
        <h1 className="mt-10 md:mt-14 text-center font-serif leading-[1.05] tracking-tight text-cream animate-fade-up" style={{ animationDelay: '200ms' }}>
          <span className="block text-5xl md:text-7xl lg:text-[5.5rem]">The agent you trust.</span>
          <span className="block italic text-gradient-brand text-5xl md:text-7xl lg:text-[5.5rem] mt-1">
            Unseen by everyone else.
          </span>
        </h1>

        <p className="mt-7 md:mt-9 text-center text-smoke text-base md:text-lg max-w-2xl mx-auto leading-relaxed animate-fade-up" style={{ animationDelay: '350ms' }}>
          Arsene is the trust, privacy and policy layer for autonomous AI agents on Solana.
          Verifiable identity. Private x402 payment rails. On-chain guardrails — through a single SDK.
        </p>

        {/* CTAs */}
        <div className="mt-9 md:mt-11 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: '500ms' }}>
          <WalletMultiButton />
          <a
            href="https://gmgn.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-white/15 text-cream hover:bg-white/5 hover:border-white/25 transition-all text-sm font-medium"
          >
            Buy $ARSENE
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M7 17L17 7M17 7H8M17 7v9" />
            </svg>
          </a>
        </div>

        {/* Three-layer pill row */}
        <div className="mt-16 md:mt-20 grid grid-cols-3 gap-3 md:gap-6 max-w-3xl mx-auto animate-fade-up" style={{ animationDelay: '700ms' }}>
          {[
            { label: 'Masque', subtitle: 'Identity', color: 'from-cyan-brand/80 to-cyan-brand/20' },
            { label: 'Ombre', subtitle: 'Privacy', color: 'from-pink-brand/80 to-pink-brand/20' },
            { label: 'Serrure', subtitle: 'Policy', color: 'from-violet-brand/80 to-violet-brand/20' },
          ].map((item) => (
            <div
              key={item.label}
              className="group relative p-[1px] rounded-xl overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-40 group-hover:opacity-80 transition-opacity`} />
              <div className="relative bg-velvet/80 backdrop-blur-sm rounded-xl p-4 md:p-5">
                <div className="font-serif italic text-xl md:text-2xl text-cream">{item.label}</div>
                <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-smoke mt-1">
                  {item.subtitle}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
