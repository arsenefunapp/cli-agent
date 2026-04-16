'use client';

import { useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';

const WalletMultiButton = dynamic(
  async () =>
    (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

// SVG icons
const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const CoinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9.5a2.5 2.5 0 0 0-5 0v5a2.5 2.5 0 0 0 5 0" />
    <path d="M12 6v1.5M12 16.5V18" />
  </svg>
);

const MenuIcon = ({ open }: { open: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    {open ? (
      <>
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
      </>
    ) : (
      <>
        <line x1="4" y1="7" x2="20" y2="7" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="17" x2="20" y2="17" />
      </>
    )}
  </svg>
);

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-ink/50 border-b border-white/[0.06]">
      <nav className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-20 flex items-center justify-between">
        {/* Left: Logo + wordmark */}
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="relative w-8 h-8 md:w-9 md:h-9">
            <Image
              src="/logo.png"
              alt="Arsene"
              fill
              sizes="40px"
              className="object-contain transition-transform group-hover:scale-110"
              priority
            />
          </div>
          <span className="font-serif italic text-2xl md:text-3xl tracking-tight text-cream">
            arsene
          </span>
        </a>

        {/* Center: nav links (desktop) */}
        <div className="hidden lg:flex items-center gap-8 text-sm text-smoke font-medium">
          <a href="/#problem" className="hover:text-cream transition-colors">Problem</a>
          <a href="/#protocol" className="hover:text-cream transition-colors">Protocol</a>
          <a href="/demo" className="hover:text-cream transition-colors">Demo</a>
          <a href="/docs" className="hover:text-cream transition-colors">Docs</a>
        </div>

        {/* Right: actions (desktop) */}
        <div className="hidden md:flex items-center gap-2">
          <IconLink href="https://x.com/arsenedotfun" label="Twitter / X">
            <XIcon />
          </IconLink>
          <IconLink href="https://github.com/arsenefunappapp" label="GitHub">
            <GithubIcon />
          </IconLink>
          <a
            href="https://gmgn.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-white/10 text-cream hover:bg-white/5 hover:border-white/20 transition-all"
          >
            <CoinIcon />
            <span>Buy Coin</span>
          </a>
          <WalletMultiButton />
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-cream p-1.5"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <MenuIcon open={open} />
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/[0.06] bg-ink/95 backdrop-blur-xl">
          <div className="px-5 py-5 flex flex-col gap-4">
            <a href="/#problem" onClick={() => setOpen(false)} className="text-smoke hover:text-cream py-1">Problem</a>
            <a href="/#protocol" onClick={() => setOpen(false)} className="text-smoke hover:text-cream py-1">Protocol</a>
            <a href="/demo" onClick={() => setOpen(false)} className="text-smoke hover:text-cream py-1">Demo</a>
            <a href="/docs" onClick={() => setOpen(false)} className="text-smoke hover:text-cream py-1">Docs</a>
            <div className="h-px bg-white/[0.06] my-1" />
            <div className="flex items-center gap-2">
              <IconLink href="https://x.com/arsenedotfun" label="X"><XIcon /></IconLink>
              <IconLink href="https://github.com/arsenefunapp" label="GitHub"><GithubIcon /></IconLink>
              <a
                href="https://gmgn.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2.5 rounded-lg border border-white/10 text-cream"
              >
                <CoinIcon />
                <span>Buy Coin</span>
              </a>
            </div>
            <div className="w-full">
              <WalletMultiButton style={{ width: '100%', justifyContent: 'center' }} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 text-cream/80 hover:text-cream hover:bg-white/5 hover:border-white/20 transition-all"
    >
      {children}
    </a>
  );
}
